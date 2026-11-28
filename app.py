import json
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv()

BASE_DIR = Path(__file__).parent
MODEL = os.getenv("OPENAI_MODEL", "gpt-6-luna")

# USE_MOCK=1 dans .env : n'appelle jamais OpenAI, utilise reponses_chatbot.json
USE_MOCK = os.getenv("USE_MOCK", "0") == "1"

# Le client n'est créé que si une clé existe (sinon le serveur démarre quand même)
client = OpenAI() if os.getenv("OPENAI_API_KEY") and not USE_MOCK else None

app = FastAPI(title="TravelBot API")

# ---------------------------------------------------------------------------
# Les 3 questions proposées au client
# ---------------------------------------------------------------------------
QUESTIONS = {
    "destinations": {
        "label": "Quelles destinations me conseillez-vous ?",
        "focus": (
            "Présente exactement 2 destinations dans `destinations` : Sousse puis Monastir "
            "(ville, pays, points forts, nombre de jours conseillé). "
            "Laisse `estimated_budget` à null et `itinerary` vide."
        ),
    },
    "budget": {
        "label": "Quel budget dois-je prévoir ?",
        "focus": (
            "Donne une estimation réaliste dans `estimated_budget` "
            "(min, max, devise, détail dans notes : hébergement, repas, transport). "
            "Laisse `destinations` et `itinerary` vides."
        ),
    },
    "itinerary": {
        "label": "Pouvez-vous me proposer un itinéraire ?",
        "focus": (
            "Propose un itinéraire jour par jour dans `itinerary` (3 à 5 jours). "
            "Laisse `destinations` vide et `estimated_budget` à null."
        ),
    },
}

SYSTEM_INSTRUCTIONS = """
Tu es un assistant virtuel spécialisé dans la planification de voyages.
Le client choisit une question parmi trois propositions et tu y réponds directement.

Destinations choisies par le client : Sousse et Monastir (Tunisie), uniquement.
Ne propose aucune autre ville. Séjour de référence : 4 jours, 2 jours à Sousse puis 2 jours à Monastir.

Règles :
1. Réponds en français.
2. Sois clair, pratique, bienveillant et concis.
3. Les informations manquantes (dates, durée, budget) ne doivent pas te bloquer :
   fais des hypothèses raisonnables et dis-les dans `reply`.
4. Devise par défaut : TND.
5. Remplis uniquement les champs du schéma demandés pour la question posée.
"""


# ---------------------------------------------------------------------------
# Schémas de données
# ---------------------------------------------------------------------------
class DestinationSuggestion(BaseModel):
    city: str
    country: str
    highlights: list[str]
    recommended_days: int


class BudgetEstimate(BaseModel):
    min_amount: float
    max_amount: float
    currency: str
    notes: str


class ItineraryDay(BaseModel):
    day: int
    title: str
    activities: list[str]


class TravelBotResponse(BaseModel):
    reply: str
    destinations: list[DestinationSuggestion] = Field(default_factory=list)
    estimated_budget: BudgetEstimate | None = None
    itinerary: list[ItineraryDay] = Field(default_factory=list)


class ChatRequest(BaseModel):
    question_id: str


# ---------------------------------------------------------------------------
# Contrôle : la réponse d'OpenAI ne doit parler que de Sousse et Monastir
# ---------------------------------------------------------------------------
ALLOWED_CITIES = {"sousse", "monastir"}


def mentions_allowed_city(text: str) -> bool:
    text = text.lower()
    return any(city in text for city in ALLOWED_CITIES)


def is_valid(question_id: str, parsed: TravelBotResponse) -> bool:
    if question_id == "destinations":
        cities = {d.city.strip().lower() for d in parsed.destinations}
        return cities == ALLOWED_CITIES
    if question_id == "budget":
        return parsed.estimated_budget is not None and mentions_allowed_city(parsed.reply)
    if question_id == "itinerary":
        return len(parsed.itinerary) > 0 and mentions_allowed_city(parsed.reply)
    return False


# ---------------------------------------------------------------------------
# Réponses de secours (reponses_chatbot.json)
# ---------------------------------------------------------------------------
def load_mock(question_id: str) -> TravelBotResponse | None:
    path = BASE_DIR / "reponses_chatbot.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return TravelBotResponse(**data[question_id])
    except (OSError, KeyError, ValueError):
        return None


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.get("/")
async def home():
    return FileResponse(BASE_DIR / "travel.html")


@app.get("/travel.js")
async def script():
    return FileResponse(BASE_DIR / "travel.js", media_type="text/javascript")


@app.get("/api/questions")
async def list_questions():
    return [{"id": qid, "label": q["label"]} for qid, q in QUESTIONS.items()]


@app.post("/api/chat", response_model=TravelBotResponse)
async def chat(payload: ChatRequest):
    question = QUESTIONS.get(payload.question_id)
    if question is None:
        raise HTTPException(status_code=400, detail="Question inconnue")

    # Mode test : réponses du fichier JSON, sans appel OpenAI
    if client is None:
        mock = load_mock(payload.question_id)
        if mock is None:
            raise HTTPException(status_code=503, detail="Aucune clé OpenAI et pas de fichier de secours")
        return mock

    conversation = [
        {"role": "system", "content": SYSTEM_INSTRUCTIONS},
        {
            "role": "user",
            "content": f"{question['label']}\n\nConsigne de remplissage : {question['focus']}",
        },
    ]

    try:
        response = client.responses.parse(
            model=MODEL,
            input=conversation,
            text_format=TravelBotResponse,
        )
        parsed = response.output_parsed
        if parsed is not None and is_valid(payload.question_id, parsed):
            return parsed
        print("Réponse OpenAI hors sujet (autres villes que Sousse et Monastir) : secours JSON")
    except Exception as e:
        print(f"Erreur OpenAI : {e}")

    # Secours : si OpenAI échoue, on renvoie la réponse du fichier JSON
    mock = load_mock(payload.question_id)
    if mock is not None:
        return mock
    raise HTTPException(status_code=502, detail="Erreur OpenAI et aucune réponse de secours")

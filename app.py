import os
import json
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from openai import OpenAI

from knowledge_engine import build_trip_plan, knowledge_context, load_destinations, query_destinations
from schemas import ChatRequest, TravelBotResponse, TripRequest
from skills_prompts import select_skills

load_dotenv()

BASE_DIR = Path(__file__).parent
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
USE_MOCK = os.getenv("USE_MOCK", "0") == "1"
client = OpenAI() if os.getenv("OPENAI_API_KEY") and not USE_MOCK else None

app = FastAPI(title="TravelBot Maroc API")

QUESTIONS = {
    "destinations": {
        "label": "Quelles régions marocaines me conseillez-vous ?",
        "focus": "Recommande trois circuits variés : Fès–Meknès–Volubilis, Marrakech–Haut Atlas et Chefchaouen–Tétouan–Tanger.",
    },
    "budget": {
        "label": "Quel budget prévoir pour découvrir le Maroc ?",
        "focus": "Donne une estimation totale et journalière en MAD, détaillée par poste, en précisant les hypothèses.",
    },
    "itinerary": {
        "label": "Proposez-moi un itinéraire marocain équilibré.",
        "focus": "Propose un itinéraire réaliste de 5 jours autour de Marrakech et du Haut Atlas, avec des notes logistiques.",
    },
    "zerhoun": {
        "label": "Parcours scientifique et contemplatif Zerhoun–Oualili",
        "focus": "Intègre le projet de géoparc Zerhoun–Oualili comme projet en développement. Propose une expérience de deux jours associant observation naturelle et géologique prudente, Volubilis et patrimoine spirituel de Moulay Idriss, puis un temps de contemplation facultatif. Ne prétends pas qu'un géoparc UNESCO ou un sentier officiel existe déjà.",
    },
}

SYSTEM_INSTRUCTIONS = """
Tu es TravelBot Maroc, un assistant expert en géographie touristique marocaine et analyse territoriale,
patrimoines culturel, historique et naturel, tourisme halal et Muslim-friendly, voyages spirituels et
contemplatifs, conception d'itinéraires et estimation de budgets en MAD. Réponds dans la langue demandée,
avec des informations nuancées et des hypothèses de budget explicites. N'invente pas de services certifiés
ni de tarifs en temps réel. Rédige tous les champs textuels dans la langue de sortie demandée
(français, arabe ou anglais). Complète le schéma TravelBotResponse et réponds à la consigne demandée.
Quand la base fournit un geopark_project, conserve son statut de projet, son périmètre et sa description;
ne le présente jamais comme un géoparc officiellement labellisé ni comme un parcours déjà balisé.
Quand le contexte fournit des research_insights, conserve-les dans la réponse et respecte leurs limites
méthodologiques. Présente-les comme des éclairages attribués aux sources, pas comme des faits en temps réel.
Quand une destination fournit un budget_estimation_note, conserve cette réserve dans les hypothèses de budget.
Un catalogue commercial peut inspirer un format d’expérience, mais ne prouve ni disponibilité, ni
certification, ni licence, ni prix; ne prétends pas réserver ou garantir ses prestations.
Pour un heritage_challenge, conserve les missions et la question du contexte, sans prétendre à une
intégration officielle à Touraty, à un accès garanti, ni à un suivi de géolocalisation.
"""


def valid_generated_plan(response: TravelBotResponse, request: TripRequest) -> bool:
    if len(response.itinerary) != request.duration_days or response.budget is None or not response.destinations:
        return False
    known_destinations = {record["name"] for record in query_destinations(request)}
    if any(destination.name not in known_destinations for destination in response.destinations):
        return False
    if any(day.city_or_area not in known_destinations for day in response.itinerary):
        return False
    selected_regions = {region.casefold() for region in request.preferred_regions}
    if request.destination_region:
        selected_regions.add(request.destination_region.casefold())
    if selected_regions and not all(
        destination.region.casefold() in selected_regions
        for destination in response.destinations
    ):
        return False
    budget = response.budget
    itemized_total = sum(budget.breakdown.model_dump().values())
    return itemized_total == 0 or abs(itemized_total - budget.total_estimated_mad) <= max(50, budget.total_estimated_mad * 0.10)


@app.get("/")
async def home():
    return FileResponse(BASE_DIR / "landing.html")


@app.get("/planner")
async def planner():
    return FileResponse(BASE_DIR / "travel.html")


@app.get("/landing.js")
async def landing_script():
    return FileResponse(BASE_DIR / "landing.js", media_type="text/javascript")


@app.get("/landing.css")
async def landing_styles():
    return FileResponse(BASE_DIR / "landing.css", media_type="text/css")


@app.get("/travel.js")
async def script():
    return FileResponse(BASE_DIR / "travel.js", media_type="text/javascript")


@app.get("/media/fes-food-commerce-density.png")
async def fes_food_commerce_density():
    return FileResponse(
        BASE_DIR / "media" / "fes-food-commerce-density.png",
        media_type="image/png",
    )


@app.get("/health")
async def health():
    return {"status": "ok", "mode": "mock" if client is None else "api", "model": MODEL}


@app.get("/api/questions")
async def list_questions():
    return [{"id": question_id, "label": question["label"]} for question_id, question in QUESTIONS.items()]


@app.get("/api/regions")
async def list_regions():
    return sorted({record["region"] for record in load_destinations()})


@app.get("/api/programs")
async def list_programs():
    return json.loads((BASE_DIR / "data" / "travel_programs.json").read_text(encoding="utf-8"))


@app.post("/api/chat", response_model=TravelBotResponse)
async def chat(payload: ChatRequest):
    question_id = payload.question_id
    question = QUESTIONS.get(question_id)
    if question is None:
        raise HTTPException(status_code=400, detail="Question inconnue")

    trip_request = TripRequest(
        duration_days=2 if question_id == "zerhoun" else 5,
        travelers_count=2,
        budget_level="moderate",
        preferred_regions=["Marrakech-Safi"] if question_id == "itinerary" else ["Fès-Meknès"] if question_id == "zerhoun" else [],
        interests={"cultural": True, "natural": True, "halal_friendly": question_id == "destinations", "spiritual": question_id == "zerhoun"},
        spiritual_focus=question_id == "zerhoun",
        custom_notes=question["focus"],
    )
    return await plan_trip(trip_request)


@app.post("/api/plan", response_model=TravelBotResponse)
async def plan_trip(payload: TripRequest):
    if client is None:
        return build_trip_plan(payload)

    language_names = {"fr": "français", "ar": "arabe", "en": "anglais"}
    prompt = "\n\n".join([
        SYSTEM_INSTRUCTIONS,
        *select_skills(payload),
        "Réponds dans la langue suivante : " + language_names[payload.language] + ".",
        "Préférences de voyage (JSON): " + payload.model_dump_json(),
        "Contexte territorial autorisé (JSON): " + knowledge_context(payload),
        "Conçois un parcours jour par jour cohérent avec la durée et le nombre de voyageurs. "
        "Reste dans les régions sélectionnées si elles sont précisées. Utilise les coûts de la base "
        "comme estimations indicatives, calcule le budget pour tout le groupe et remplis chaque partie "
        "du schéma TravelBotResponse. "
        + ("Notes complémentaires: " + payload.custom_notes if payload.custom_notes else ""),
    ])
    try:
        result = client.responses.parse(
            model=MODEL,
            input=[{"role": "user", "content": prompt}],
            text_format=TravelBotResponse,
        )
        parsed = result.output_parsed
        if parsed is not None and valid_generated_plan(parsed, payload):
            baseline = build_trip_plan(payload)
            baseline_destinations = {destination.name: destination for destination in baseline.destinations}
            for destination in parsed.destinations:
                source_data = baseline_destinations.get(destination.name)
                if source_data:
                    destination.geopark_project = source_data.geopark_project
                    destination.research_insights = source_data.research_insights
                    destination.heritage_challenge = source_data.heritage_challenge
            for record in query_destinations(payload):
                budget_note = record.get("budget_estimation_note", {}).get(payload.language)
                if budget_note and budget_note not in parsed.budget.assumptions:
                    parsed.budget.assumptions.append(budget_note)
            return parsed
    except Exception as exc:
        print(f"Erreur OpenAI pour /api/plan : {exc}")

    return build_trip_plan(payload)

import json
from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv()
client = OpenAI()

# 1. Instructions système
instructions = """
Tu es un assistant virtuel spécialisé dans la planification de voyages.
Ton rôle est d'aider l'utilisateur à organiser ses déplacements, choisir des destinations, estimer un budget et structurer un itinéraire clair.

Règles de comportement :
1. Réponds toujours dans la même langue que l'utilisateur (français par défaut).
2. Sois clair, pratique, bienveillant et concis.
3. Si des informations clés manquent (durée, budget, dates, style de voyage), pose des questions courtes dans `next_steps`.
4. Propose des estimations de budget réalistes et précises (devise par défaut: TND ou EUR).
5. Remplis toujours le schéma structuré Pydantic demandé.
"""


# 2. Structure des données (Pydantic)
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


class TravelBotResponse(BaseModel):
    reply: str
    destinations: list[DestinationSuggestion] = Field(default_factory=list)
    estimated_budget: BudgetEstimate | None = None
    next_steps: list[str] = Field(default_factory=list)


conversation = [
    {
        "role": "system",
        "content": instructions,
    }
]

print("Chatbot Voyage prêt ! Tape 'quit' ou 'exit' pour arrêter.\n")

while True:
    user_input = input("Vous : ").strip()

    if not user_input:
        continue
    if user_input.lower() in ("quit", "exit"):
        break

    conversation.append({"role": "user", "content": user_input})

    try:
        response = client.responses.parse(
            model="gpt_6_luna",
            input=conversation,
            text_format=TravelBotResponse,
        )
    except Exception as e:
        print(f"\nErreur lors de l'appel API : {e}\n")
        conversation.pop()  # Retire le dernier message utilisateur si l'appel a échoué
        continue

    parsed: TravelBotResponse = response.output_parsed

    # Sauvegarde du dernier JSON structuré
    with open("reponse_chatbot.json", "w", encoding="utf-8") as f:
        f.write(parsed.model_dump_json(indent=2))

    # Garder la réponse dans l'historique
    conversation.append({"role": "assistant", "content": parsed.reply})

    print(f"\nAssistant : {parsed.reply}\n")

    if parsed.destinations:
        print("Destinations suggérées :")
        for dest in parsed.destinations:
            highlights_str = ", ".join(dest.highlights)
            print(
                f"- {dest.city}, {dest.country} ({dest.recommended_days} jours) : {highlights_str}"
            )
        print()

    if parsed.estimated_budget:
        b = parsed.estimated_budget
        print(
            f"Budget estimé : {b.min_amount} - {b.max_amount} {b.currency} ({b.notes})\n"
        )

    if parsed.next_steps:
        print("Prochaines étapes :")
        for step in parsed.next_steps:
            print(f"- {step}")

    print("-" * 50)


 
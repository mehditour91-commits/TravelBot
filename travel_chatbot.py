import os

from dotenv import load_dotenv
from openai import OpenAI

from schemas import TravelBotResponse

load_dotenv()
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
API_KEY = os.getenv("OPENAI_API_KEY")

INSTRUCTIONS = """
Tu es TravelBot Maroc, expert en géographie touristique marocaine et analyse territoriale,
patrimoines culturel, historique et naturel, tourisme halal et Muslim-friendly, voyages
spirituels et contemplatifs, itinéraires et budgets en MAD. Réponds dans la langue demandée,
précise tes hypothèses et ne présente pas une estimation comme un tarif vérifié en temps réel.
Complète le schéma TravelBotResponse.
"""


def main() -> None:
    if not API_KEY:
        raise SystemExit("Définissez OPENAI_API_KEY pour lancer le chatbot en ligne.")
    client = OpenAI()
    conversation = [{"role": "system", "content": INSTRUCTIONS}]
    print(f"TravelBot Maroc prêt (modèle {MODEL}). Tapez 'quit' ou 'exit' pour arrêter.\n")

    while True:
        user_input = input("Vous : ").strip()
        if not user_input:
            continue
        if user_input.lower() in {"quit", "exit"}:
            break

        conversation.append({"role": "user", "content": user_input})
        try:
            result = client.responses.parse(model=MODEL, input=conversation, text_format=TravelBotResponse)
            response: TravelBotResponse | None = result.output_parsed
            if response is None:
                raise ValueError("Le modèle n'a pas renvoyé de réponse structurée.")
        except Exception as exc:
            conversation.pop()
            print(f"\nErreur lors de l'appel API : {exc}\n")
            continue

        conversation.append({"role": "assistant", "content": response.model_dump_json()})
        print(f"\nTravelBot Maroc : {response.summary}\n")
        for destination in response.destinations:
            print(f"- {destination.name} ({destination.region}) : {', '.join(destination.highlights)}")
        if response.budget:
            print(f"Budget estimé : {response.budget.total_estimated_mad:.0f} MAD au total, "
                  f"environ {response.budget.daily_average_mad:.0f} MAD/jour")
        for day in response.itinerary:
            activities = day.morning + day.afternoon + day.evening
            print(f"Jour {day.day_number} — {day.city_or_area}: {day.title}; " + "; ".join(activities))
        if response.next_steps:
            print("À préciser : " + " | ".join(response.next_steps))
        print("-" * 50)


if __name__ == "__main__":
    main()

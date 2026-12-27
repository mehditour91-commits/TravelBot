territorial_geography_skill = """
## Géographie touristique et cohérence territoriale
N'enchaîne pas des régions éloignées sans marge ni justification. Utilise uniquement la connectivité
fournie: ONCF dessert les principaux axes ferrés, mais pas les vallées, montagnes, littoraux et zones
désertiques sans correspondance routière. Distingue trajet en train et accès final par route; les cols
de l'Atlas, conditions météo et temps de route sont à confirmer. Évite les horaires et distances exacts
non sourcés. Place des étapes voisines ensemble et garde des journées réalistes.
"""

heritage_interpretation_skill = """
## Interprétation patrimoniale
Ancre chaque recommandation dans les éléments patrimoniaux fournis. Distingue périodes, patrimoine
matériel et immatériel; valorise gastronomie, artisanat et architecture avec leur contexte. N'invente
pas de faits, statuts UNESCO, ouvertures, accès à des lieux de culte ou cérémonies. Signale les accès
qui doivent être vérifiés et conseille un guide local lorsque cela est pertinent.
"""

halal_spiritual_skill = """
## Accueil halal, spirituel et contemplatif
Présente la disponibilité halal comme une indication générale lorsque la base le dit, jamais comme
une certification d'établissement. Invite à confirmer ingrédients, pratiques et services directement.
Respecte les lieux de culte, les horaires de prière et les restrictions d'accès. Ne présume pas des
croyances du voyageur. Favorise les visites calmes, les guides locaux et le respect des communautés,
des paysages et des usages.

Pour le projet Zerhoun–Oualili, propose une progression facultative: observation de la nature et de
la géologie, lecture du patrimoine humain, puis temps de contemplation. Distingue les faits
documentés de la réflexion personnelle. Le géoparc est un projet en développement: ne le présente
pas comme un label UNESCO acquis, un parcours balisé ou un programme officiel.
"""

budget_engineering_skill = """
## Budget transparent en MAD
Utilise la base de coûts indicative comme ordre de grandeur par personne et par jour, pas comme tarif
en direct. Ajuste le total à la durée, au nombre de voyageurs et au niveau économique, modéré ou
premium. Donne toujours un total, une moyenne par jour, et une ventilation hébergement, transport,
repas, visites/activités. Rends explicites les hypothèses et exclusions; préviens que saison, trajets,
réservations et choix personnels peuvent modifier le montant.
"""


SKILLS = {
    "territorial_geography_skill": territorial_geography_skill,
    "heritage_interpretation_skill": heritage_interpretation_skill,
    "halal_spiritual_skill": halal_spiritual_skill,
    "budget_engineering_skill": budget_engineering_skill,
}


def select_skills(request) -> list[str]:
    selected = ["territorial_geography_skill", "heritage_interpretation_skill", "budget_engineering_skill"]
    interests = request.interests
    if interests.halal_friendly or interests.spiritual or request.halal_priority or request.spiritual_focus:
        selected.append("halal_spiritual_skill")
    return [SKILLS[name] for name in selected]

# TravelBot Maroc — conception

Assistant de planification touristique marocaine avec un serveur FastAPI, une interface HTML/JavaScript et un moteur de connaissance local. Le mode mock construit ses recommandations, itinéraires et estimations MAD à partir de la base territoriale, sans appel OpenAI.

## Architecture

```mermaid
flowchart LR
    HOME["landing.html + landing.css + landing.js"] -->|/planner| UI["travel.html + travel.js"]
    UI -->|POST /api/plan| API["FastAPI app.py"]
    API --> KE["knowledge_engine.py"]
    KE --> DATA["data/morocco_destinations.json"]
    API --> SKILLS["skills_prompts.py"]
    API -->|si configuré| AI["OpenAI Responses API"]
    API -->|mode mock ou secours| KE
    API --> UI
```

FastAPI sert la page et son API. La base est un fichier JSON local; il n'y a ni base SQL ni état utilisateur persistant. Les coordonnées sont incluses pour préparer la future carte, sans dépendance cartographique à ce stade.

## Routes

| Route | Rôle |
|---|---|
| `GET /` | Vitrine TravelBot Maroc et parcours signatures |
| `GET /planner` | Planificateur interactif |
| `GET /landing.js`, `GET /landing.css` | Assets de la vitrine multilingue |
| `GET /travel.js` | Script du planificateur |
| `GET /health` | État du service, mode actif et modèle configuré |
| `GET /api/questions` | Questions de démarrage rapide |
| `GET /api/regions` | Régions disponibles dans la base |
| `POST /api/chat` | Compatibilité avec les questions de démarrage; délègue au planificateur |
| `POST /api/plan` | Planification selon formulaire `TripRequest`; réponse `TravelBotResponse` |

Le mode API injecte le contexte territorial filtré et les modules de compétences pertinents dans le prompt OpenAI. Si le modèle est indisponible ou renvoie un plan incohérent, le serveur produit un plan local depuis la même base.

## Modèles et connaissances

`schemas.py` définit `TripRequest`, ses intérêts, les recommandations géolocalisées, l'estimation MAD ventilée et les journées d'itinéraire. La demande accepte les régions souhaitées, la durée, la taille du groupe, le niveau de budget, les priorités halal/spirituelles, la langue (`fr`, `ar`, `en`) et des notes libres.

`knowledge_engine.py` charge les destinations, filtre par région, classe selon les intérêts, le niveau budgétaire et la durée, puis construit les journées et le budget par personne et par groupe. Les coûts sont des repères indicatifs, pas des prix en direct. Les notes de connectivité signalent les axes ONCF ou les accès routiers à vérifier.

`data/morocco_destinations.json` couvre sept régions administratives avec des villes, médinas, sites archéologiques, reliefs, littoraux, oasis et destinations thermales. Le Géoparc mondial UNESCO du M’Goun est représenté depuis Azilal; les geosites et conditions d’accès restent à confirmer localement. Son estimation budgétaire est un repère provisoire par analogie avec une destination de montagne et cette réserve est affichée dans les hypothèses. `data/research_lenses.json` relie des documents de recherche et de conception aux destinations, en affichant leur statut et leurs limites d'interprétation. Les informations d'ouverture, les temps de route, les horaires, les conditions météo et les services d'hébergement doivent être confirmés avant le voyage.

`skills_prompts.py` fournit les consignes de géographie territoriale, d'interprétation patrimoniale, d'accueil halal/spirituel et de budget transparent. Elles sont ajoutées selon les priorités exprimées.

La vitrine présente des parcours signatures et renvoie vers le planificateur. Les modèles Zerhoun et Rif préremplissent la région, la durée, les intérêts et les notes de voyage; le séjour Sakan issu du flyer ouvre une demande d'information par e-mail. Les offres et prix du flyer restent à reconfirmer auprès du prestataire.

La carte Leaflet affiche les destinations recommandées, les étapes numérotées et le tracé ordonné de l'itinéraire. Si le CDN Leaflet ou les tuiles cartographiques ne sont pas accessibles, un message de repli est affiché et les listes restent disponibles. L'interface, la sortie mock et les prompts prennent en charge le français, l'arabe (RTL) et l'anglais. Les boutons d'export impriment/enregistrent en PDF, ou téléchargent le plan en JSON ou texte.

## Fichiers principaux

| Fichier | Rôle |
|---|---|
| `app.py` | Routes FastAPI, appel OpenAI et réponses de secours générées |
| `schemas.py` | Contrats Pydantic partagés |
| `knowledge_engine.py` | Recherche, classement et planification locale |
| `skills_prompts.py` | Modules de consignes par domaine |
| `data/morocco_destinations.json` | Base territoriale marocaine |
| `travel.html`, `travel.js` | Formulaire, questions rapides et affichage des résultats |
| `travel_chatbot.py` | Interface CLI OpenAI, utilisant les schémas partagés |
| `requirements.txt` | Dépendances Python épinglées |
| `.env.example` | Exemple de configuration locale |

## Configuration et lancement

Copier `.env.example` vers `.env`. Pour tester le planificateur hors ligne, garder `USE_MOCK=1`. Pour les réponses générées, configurer `OPENAI_API_KEY` et `USE_MOCK=0`. `OPENAI_MODEL` vaut `gpt-4o-mini` par défaut.

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python serveur.py
```

Le serveur s'ouvre sur `http://127.0.0.1:8000`. `OPEN_BROWSER=0` désactive l'ouverture automatique. Le point de santé est `http://127.0.0.1:8000/health`.

## Limites connues

- Les coordonnées et itinéraires sont des repères de visualisation, pas des données de navigation en temps réel.
- Les estimations sont indicatives; elles ne consultent pas les tarifs, disponibilités ou calendriers en direct.
- La couverture de données est un socle, pas une base exhaustive du patrimoine marocain.
- Les offres commerciales citées dans les documents fournis ne sont pas vérifiées et ne sont pas réservables dans le prototype.
- Les demandes e-mail reposent sur le client de messagerie du visiteur; le serveur ne stocke pas les prospects.
- Le prototype n'intègre pas de paiement, de disponibilité fournisseur en direct, de CRM ni de confirmation de réservation.

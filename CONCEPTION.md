# TravelBot : conception

Chatbot de planification de voyage sur la côte du Sahel (Tunisie). Le client choisit l'une des trois questions proposées, le serveur interroge OpenAI et renvoie une réponse structurée que la page affiche en cartes.

**Destinations :** Sousse et Monastir
**Pile technique :** Python, FastAPI, OpenAI (Structured Outputs), HTML et JavaScript

## 1. Principe

Le client ne saisit aucun texte. Il clique sur une question, et le chatbot répond uniquement à celle-ci. Chaque réponse remplit une seule section de la page.

| Question | Section remplie |
|---|---|
| Quelles destinations me conseillez-vous ? | Destinations suggérées |
| Quel budget dois-je prévoir ? | Budget estimé |
| Pouvez-vous me proposer un itinéraire ? | Itinéraire |

## 2. Architecture

```mermaid
flowchart LR
    N["Navigateur<br/>travel.html + travel.js"] -->|POST /api/chat| S["Serveur FastAPI<br/>app.py"]
    S -->|prompt + schéma| O["OpenAI<br/>responses.parse"]
    O -->|JSON structuré| C{"Contrôle<br/>is_valid()"}
    C -->|valide| S
    C -->|échec ou hors sujet| J["Secours<br/>reponses_chatbot.json"]
    J --> S
    S -->|JSON| N
```

Un seul service Python suffit : FastAPI sert à la fois la page, le script et l'API. Il n'y a ni base de données ni état conservé côté serveur.

## 3. Parcours d'un clic

```mermaid
sequenceDiagram
    participant N as Navigateur (travel.js)
    participant S as Serveur (app.py)
    participant O as OpenAI
    N->>S: GET /api/questions
    S-->>N: les 3 questions
    N->>S: POST /api/chat {"question_id": "budget"}
    S->>S: construit le prompt de la question
    S->>O: responses.parse(TravelBotResponse)
    O-->>S: JSON structuré
    S->>S: is_valid() : Sousse et Monastir uniquement
    alt réponse valide
        S-->>N: réponse d'OpenAI
    else erreur ou hors sujet
        S-->>N: réponse de reponses_chatbot.json
    end
    N->>N: affiche le message et remplit la section
```

## 4. API

| Route | Rôle |
|---|---|
| `GET /` | Renvoie `travel.html` |
| `GET /travel.js` | Renvoie le script de la page |
| `GET /api/questions` | Liste des 3 questions (`id` et `label`) |
| `POST /api/chat` | Reçoit `{"question_id": "..."}`, renvoie un `TravelBotResponse` |

Erreurs : `400` si la question est inconnue, `503` ou `502` si OpenAI et le fichier de secours sont tous deux indisponibles.

## 5. Format des réponses

Toutes les réponses suivent le même schéma, `TravelBotResponse`. Seul le champ lié à la question est rempli.

| Champ | Contenu | destinations | budget | itinerary |
|---|---|:---:|:---:|:---:|
| `reply` | Message affiché dans le chat | rempli | rempli | rempli |
| `destinations` | Liste de villes (ville, pays, points forts, jours conseillés) | rempli | vide | vide |
| `estimated_budget` | Fourchette min/max, devise, détail | vide | rempli | vide |
| `itinerary` | Programme jour par jour (jour, titre, activités) | vide | vide | rempli |

## 6. Règles de contrôle

Avant d'afficher une réponse d'OpenAI, le serveur vérifie qu'elle reste dans le sujet. En cas d'échec, il utilise la réponse de secours.

| Question | Condition |
|---|---|
| destinations | Les villes renvoyées sont exactement Sousse et Monastir |
| budget | `estimated_budget` est rempli et la réponse parle de Sousse ou Monastir |
| itinerary | `itinerary` n'est pas vide et la réponse parle de Sousse ou Monastir |

La réponse de secours est aussi utilisée quand OpenAI renvoie une erreur, quand aucune clé n'est configurée, ou quand le mode test est activé.

## 7. Fichiers

| Fichier | Rôle |
|---|---|
| `app.py` | Serveur FastAPI : routes, questions, appel OpenAI, contrôle, secours |
| `travel.html` | Structure et style de la page (discussion à gauche, résultats à droite) |
| `travel.js` | Boutons, appel au serveur, affichage des sections |
| `reponses_chatbot.json` | Réponses de secours, une par question |
| `serveur.py` | Lanceur : démarre le serveur et ouvre le navigateur |
| `requirements.txt` | Paquets Python à installer |

## 8. Configuration

Le serveur lit ses réglages dans les variables d'environnement :

| Variable | Rôle | Défaut |
|---|---|---|
| `OPENAI_API_KEY` | Clé OpenAI (obligatoire pour les réponses générées) | aucune |
| `OPENAI_MODEL` | Modèle utilisé | `gpt-6-luna` |
| `USE_MOCK` | `1` : n'appelle pas OpenAI, utilise le fichier JSON | `0` |
| `PORT` | Port du serveur | `8000` |
| `OPEN_BROWSER` | `0` : n'ouvre pas le navigateur au démarrage | `1` |

Aucune clé ni aucun secret ne figure dans le dépôt.

## 9. Installation et lancement

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
python serveur.py
```

Ouvrir ensuite http://127.0.0.1:8000.

## 10. Sécurité et coût

- Les secrets restent hors du dépôt Git.
- L'affichage utilise `textContent` : aucun HTML venant du modèle n'est injecté dans la page.
- Chaque clic appelle l'API OpenAI, donc le coût suit l'usage. Fixer une limite de dépense dans le compte OpenAI avant toute mise en ligne.

## 11. Évolutions possibles

- Mettre en cache les réponses des 3 questions pour réduire le coût et accélérer l'affichage.
- Ajouter un choix de ville (Sousse ou Monastir) avec un budget et un itinéraire adaptés.
- Déployer sur un hébergeur Python (Render, Railway ou Cloud Run).

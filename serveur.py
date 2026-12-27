"""Lance TravelBot : python serveur.py"""
import os
import webbrowser
from threading import Timer

import uvicorn
from dotenv import load_dotenv

load_dotenv()

HOST = os.getenv("HOST", "127.0.0.1")
PORT = int(os.getenv("PORT", "8000"))
URL = f"http://{HOST}:{PORT}"


def ouvrir_navigateur():
    webbrowser.open(URL)


if __name__ == "__main__":
    print(f"TravelBot Maroc démarre sur {URL}  (Ctrl + C pour arrêter)")
    # Ouvre le navigateur 1,5 s après le démarrage (désactivable avec OPEN_BROWSER=0)
    if os.getenv("OPEN_BROWSER", "1") == "1":
        Timer(1.5, ouvrir_navigateur).start()
    uvicorn.run("app:app", host=HOST, port=PORT, reload=True)

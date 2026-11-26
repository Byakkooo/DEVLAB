"""Point d'entrée en développement : `python run.py` → http://127.0.0.1:5050"""

from dotenv import load_dotenv

load_dotenv()  # charge ../.env ou ./.env AVANT de lire la configuration

from app import create_app  # noqa: E402
from app.config import Config  # noqa: E402

app = create_app()

if __name__ == "__main__":
    # 127.0.0.1 : le serveur n'est joignable que depuis votre machine.
    app.run(host="127.0.0.1", port=Config.DEVLAB_PORT, debug=False)

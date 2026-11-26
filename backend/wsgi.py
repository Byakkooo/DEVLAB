"""Point d'entrée WSGI pour l'hébergement (PythonAnywhere, waitress, gunicorn...).

PythonAnywhere : dans l'onglet Web, le fichier WSGI doit simplement contenir
    import sys; sys.path.insert(0, "/home/<VOTRE_LOGIN>/devlab/backend")
    from wsgi import app as application
"""

from pathlib import Path

from dotenv import load_dotenv

# Charge le .env situé à la racine du projet (à côté de backend/ et frontend/).
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from app import create_app  # noqa: E402

app = create_app()

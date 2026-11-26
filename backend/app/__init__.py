"""Factory de l'application Flask DEVLAB."""

import logging

from flask import Flask, abort, jsonify, send_from_directory
from werkzeug.exceptions import HTTPException

from .config import DATA_DIR, DEV_SECRET_PLACEHOLDER, FRONTEND_DIST, Config
from .extensions import db
from .services.http_client import UpstreamError
from .services.playground import PlaygroundError


def create_app(config_class: type[Config] = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.json.ensure_ascii = False
    app.json.sort_keys = False

    if app.config["SQLALCHEMY_DATABASE_URI"].startswith("sqlite:///") and not app.testing:
        DATA_DIR.mkdir(parents=True, exist_ok=True)

    db.init_app(app)
    _register_blueprints(app)
    _register_error_handlers(app)
    _apply_security_headers(app)
    _serve_frontend(app)

    with app.app_context():
        from . import models  # noqa: F401 - enregistre les modèles avant create_all

        db.create_all()

    if app.config["SECRET_KEY"] == DEV_SECRET_PLACEHOLDER and not app.testing:
        logging.getLogger(__name__).warning(
            "DEVLAB_SECRET_KEY n'est pas défini : valeur de développement utilisée."
        )
    return app


def _register_blueprints(app: Flask) -> None:
    from .routes import (
        ai_logs,
        dashboard,
        exercises,
        health,
        module_api,
        monitoring,
        playground,
        tasks,
    )

    for module in (
        health,
        module_api,
        exercises,
        dashboard,
        tasks,
        ai_logs,
        monitoring,
        playground,
    ):
        app.register_blueprint(module.bp)


def _register_error_handlers(app: Flask) -> None:
    """Toutes les erreurs sont renvoyées en JSON, sans trace technique côté client."""

    @app.errorhandler(UpstreamError)
    def upstream_error(exc: UpstreamError):
        body = {"error": exc.message, "upstreamStatus": exc.upstream_status}
        return jsonify(body), exc.status_code

    @app.errorhandler(PlaygroundError)
    def playground_error(exc: PlaygroundError):
        return jsonify({"error": exc.message}), exc.status_code

    @app.errorhandler(HTTPException)
    def http_error(exc: HTTPException):
        return jsonify({"error": exc.description}), exc.code

    @app.errorhandler(Exception)
    def unexpected_error(exc: Exception):
        app.logger.exception("Erreur inattendue")
        return jsonify({"error": "Erreur interne du serveur."}), 500


def _apply_security_headers(app: Flask) -> None:
    @app.after_request
    def headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "no-referrer")
        return response


def _serve_frontend(app: Flask) -> None:
    """Sert le frontend compilé (frontend/dist) : une seule adresse, un seul processus.

    En développement avec Vite (hot reload), ce dossier n'est pas nécessaire.
    """
    if not (FRONTEND_DIST / "index.html").is_file():
        return

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path: str):
        if path.startswith("api/"):
            abort(404, description="Route API inconnue.")
        # send_from_directory refuse les chemins qui sortent du dossier (../).
        if path and (FRONTEND_DIST / path).is_file():
            return send_from_directory(FRONTEND_DIST, path)
        # Routes React (/exercises/catfacts...) : c'est le routeur côté navigateur qui décide.
        return send_from_directory(FRONTEND_DIST, "index.html")

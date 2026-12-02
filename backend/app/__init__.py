"""Factory de l'application Flask DEVLAB."""

import logging
import secrets

from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

from .config import DATA_DIR, DEV_SECRET_PLACEHOLDER, FRONTEND_DIST, Config
from .extensions import db
from .frontend import register_frontend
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
    register_frontend(app, FRONTEND_DIST)

    with app.app_context():
        from . import models  # noqa: F401 - enregistre les modèles avant create_all

        db.create_all()

    if app.config["SECRET_KEY"] == DEV_SECRET_PLACEHOLDER and not app.testing:
        app.config["SECRET_KEY"] = _persistent_secret_key()
    return app


def _persistent_secret_key() -> str:
    """Clé secrète générée au premier lancement et conservée dans le dossier de données.

    Personne n'a à la créer à la main ; dans Docker elle vit dans le volume /data.
    """
    key_file = DATA_DIR / ".secret_key"
    try:
        if key_file.is_file():
            return key_file.read_text(encoding="utf-8").strip()
        key = secrets.token_hex(32)
        key_file.write_text(key, encoding="utf-8")
        key_file.chmod(0o600)
        return key
    except OSError:
        logging.getLogger(__name__).warning(
            "Impossible d'écrire la clé secrète dans %s : clé temporaire utilisée.", DATA_DIR
        )
        return secrets.token_hex(32)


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

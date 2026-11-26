"""Connexion de l'éditeur (mode online). Un seul compte : vous."""

from flask import Blueprint, current_app, jsonify, request, session

from ..security import check_password, client_ip, is_editor, is_online

bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@bp.get("/me")
def me():
    return jsonify(
        {
            "mode": current_app.config["DEVLAB_MODE"],
            "role": "editor" if is_editor() else "reader",
            "canLogin": is_online(),
        }
    )


@bp.post("/login")
def login():
    if not is_online():
        return jsonify({"role": "editor"})
    limiter = current_app.extensions["login_limiter"]
    ip = client_ip()
    if limiter.blocked(ip):
        return jsonify({"error": "Trop de tentatives. Réessayez dans 15 minutes."}), 429
    password = str((request.get_json(silent=True) or {}).get("password", ""))
    if not check_password(password):
        limiter.hit(ip)
        # Message volontairement vague, et le mot de passe n'est jamais journalisé.
        current_app.logger.warning("Échec de connexion éditeur depuis %s", ip)
        return jsonify({"error": "Mot de passe incorrect."}), 401
    limiter.reset(ip)
    session.clear()  # nouvelle session : évite la fixation de session
    session["role"] = "editor"
    session.permanent = True
    return jsonify({"role": "editor"})


@bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"role": "reader" if is_online() else "editor"})

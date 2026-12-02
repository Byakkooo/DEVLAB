"""Tests des routes de l'exercice 3 (CatFacts + PokéAPI) et de /health."""

import requests

from tests.conftest import FakeResponse


def test_health_ok(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "ok"
    assert response.headers["X-Content-Type-Options"] == "nosniff"


def test_catfact_success(client, fake_get):
    fake_get(FakeResponse(200, {"fact": "Les chats dorment beaucoup.", "length": 27}))
    response = client.get("/api/catfacts/fact")
    data = response.get_json()
    assert response.status_code == 200
    assert data["fact"] == "Les chats dorment beaucoup."
    assert data["upstream"]["method"] == "GET"
    assert data["upstream"]["status"] == 200


def test_catfact_timeout_returns_504(client, fake_get):
    fake_get(requests.Timeout())
    response = client.get("/api/catfacts/fact")
    assert response.status_code == 504
    assert "timeout" in response.get_json()["error"]


def test_catfact_network_error_returns_502(client, fake_get):
    fake_get(requests.ConnectionError())
    assert client.get("/api/catfacts/fact").status_code == 502


def test_catfact_unexpected_payload(client, fake_get):
    fake_get(FakeResponse(200, {"autre": "chose"}))
    assert client.get("/api/catfacts/fact").status_code == 502


POKEMON = {
    "id": 25,
    "name": "pikachu",
    "height": 4,
    "weight": 60,
    "base_experience": 112,
    "sprites": {"front_default": "https://img/pika.png", "other": {}},
    "types": [{"type": {"name": "electric"}}],
    "abilities": [{"ability": {"name": "static"}}],
    "stats": [
        {"base_stat": 35, "stat": {"name": "hp"}},
        {"base_stat": 90, "stat": {"name": "speed"}},
    ],
}


def test_pokemon_success(client, fake_get):
    fake_get(FakeResponse(200, POKEMON))
    data = client.get("/api/pokemon/Pikachu").get_json()
    assert data["name"] == "pikachu"
    assert data["types"] == ["electric"]
    assert data["stats"][0] == {"key": "hp", "label": "PV", "value": 35}
    assert data["sprite"] == "https://img/pika.png"


def test_pokemon_not_found(client, fake_get):
    fake_get(FakeResponse(404))
    response = client.get("/api/pokemon/inexistant")
    assert response.status_code == 404
    assert "inexistant" in response.get_json()["error"]


def test_pokemon_invalid_name_rejected_before_any_call(client, fake_get):
    fake_get(AssertionError("aucun appel réseau ne doit partir"))
    response = client.get("/api/pokemon/pika%3Bchu")
    assert response.status_code == 400


def test_module_api_has_at_most_three_routes(client):
    data = client.get("/api/exercises/flask-routes/introspection").get_json()
    assert 2 <= len(data["routes"]) <= data["max"] == 3


def test_frontend_routes_and_api_404(client):
    from app.config import FRONTEND_DIST

    # Une route API inconnue reste une erreur JSON, jamais la page HTML.
    response = client.get("/api/route-inexistante")
    assert response.status_code == 404
    assert "error" in response.get_json()
    if (FRONTEND_DIST / "index.html").is_file():
        page = client.get("/exercises/catfacts")
        assert page.status_code == 200
        assert b'<div id="root">' in page.data
        assert client.get("/../backend/run.py").status_code in (200, 404)
        assert b"create_app" not in client.get("/..%2Fbackend%2Frun.py").data


def test_static_assets_are_gzipped_and_cached(client):
    from app.config import FRONTEND_DIST

    assets = (
        sorted((FRONTEND_DIST / "assets").glob("*.js"))
        if (FRONTEND_DIST / "assets").is_dir()
        else []
    )
    if not assets:
        return  # frontend non compilé : rien à servir
    url = f"/assets/{assets[0].name}"
    response = client.get(url, headers={"Accept-Encoding": "gzip"})
    assert response.headers["Content-Encoding"] == "gzip"
    assert "immutable" in response.headers["Cache-Control"]
    assert client.get("/").headers["Cache-Control"] == "no-cache"


def test_secret_key_is_generated_once_and_kept(tmp_path, monkeypatch):
    import app as app_module

    monkeypatch.setattr(app_module, "DATA_DIR", tmp_path)
    first = app_module._persistent_secret_key()
    assert len(first) == 64
    assert app_module._persistent_secret_key() == first
    assert (tmp_path / ".secret_key").read_text(encoding="utf-8") == first

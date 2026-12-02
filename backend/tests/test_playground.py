"""Tests de sécurité du Playground : la liste blanche doit empêcher toute SSRF."""

import pytest

from app.services import playground


@pytest.fixture(autouse=True)
def public_dns(monkeypatch):
    monkeypatch.setattr(playground, "_resolves_to_public_ips", lambda host: True)


@pytest.mark.parametrize(
    "url",
    [
        "http://169.254.169.254/latest/meta-data/",  # métadonnées cloud
        "http://192.168.1.1/",  # box / réseau interne
        "https://evil.example.com/",  # hôte hors liste blanche
        "file:///etc/passwd",  # schéma interdit
        "http://localhost:22/",  # port local non autorisé
        "http://user:pass@catfact.ninja/fact",  # identifiants dans l'URL
        "http://127.0.0.1:5050/api/playground/send",  # boucle sur soi-même
    ],
)
def test_forbidden_targets(client, no_network, url):
    response = client.post("/api/playground/send", json={"method": "GET", "url": url})
    assert response.status_code in (400, 403)
    assert "error" in response.get_json()


def test_private_resolution_is_refused(app, monkeypatch):
    monkeypatch.setattr(playground, "_resolves_to_public_ips", lambda host: False)
    with pytest.raises(playground.PlaygroundError):
        playground.validate_target("https://catfact.ninja/fact")


def test_allowed_target_reaches_network_layer(client, no_network):
    response = client.post(
        "/api/playground/send", json={"method": "GET", "url": "https://catfact.ninja/fact"}
    )
    # La validation passe ; seule la couche réseau (désactivée) échoue.
    assert response.status_code == 502


def test_invalid_json_body(client, no_network):
    response = client.post(
        "/api/playground/send",
        json={"method": "POST", "url": "http://127.0.0.1:5000/x", "body": "{pas du json"},
    )
    assert response.status_code == 400


def test_unsupported_method(client):
    response = client.post(
        "/api/playground/send", json={"method": "TRACE", "url": "https://catfact.ninja/fact"}
    )
    assert response.status_code == 400


def test_secrets_are_redacted_in_history():
    assert "s3cret" not in playground.redact_url("https://api.themoviedb.org/3?api_key=s3cret&q=a")
    pairs = playground.redact_pairs([{"key": "X-Api-Key", "value": "s3cret"}])
    assert pairs[0]["value"] == playground.REDACTED


def test_student_host_is_allowed_only_on_allowed_ports(app):
    # En Docker, le portfolio de l'étudiant est sur l'hôte : host.docker.internal.
    app.config["STUDENT_HOST"] = "host.docker.internal"
    target = playground.validate_target("http://host.docker.internal:5000/catfact")
    assert target.is_local
    with pytest.raises(playground.PlaygroundError):
        playground.validate_target("http://host.docker.internal:22/")


def test_exercise_target_follows_student_host(app, client):
    app.config["STUDENT_HOST"] = "host.docker.internal"
    checks = client.get("/api/exercises/catfacts").get_json()["checks"]
    assert checks["defaultTarget"] == "http://host.docker.internal:5000/catfact"
    assert client.get("/api/playground/config").get_json()["studentHost"] == "host.docker.internal"

"""Fixtures Pytest : application en mémoire et faux client HTTP (aucun appel réseau réel)."""

import pytest
import requests

from app import create_app
from app.config import TestConfig
from app.extensions import db


class FakeResponse:
    def __init__(self, status_code=200, payload=None, text=None, url="https://fake.test"):
        self.status_code = status_code
        self._payload = payload
        self.text = text if text is not None else ""
        self.url = url

    def json(self):
        if self._payload is None:
            raise ValueError("pas de JSON")
        return self._payload


@pytest.fixture
def app():
    application = create_app(TestConfig)
    with application.app_context():
        yield application
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def fake_get(monkeypatch):
    """Remplace requests.get dans le client HTTP commun. Usage : fake_get(response_ou_exception)."""

    def install(result):
        def _get(url, **kwargs):
            assert "timeout" in kwargs, "tout appel sortant doit avoir un timeout"
            if isinstance(result, Exception):
                raise result
            result.url = url
            return result

        monkeypatch.setattr("app.services.http_client.requests.get", _get)

    return install


@pytest.fixture
def no_network(monkeypatch):
    def _blocked(*args, **kwargs):
        raise requests.ConnectionError("réseau désactivé dans les tests")

    monkeypatch.setattr("app.services.playground.requests.request", _blocked)

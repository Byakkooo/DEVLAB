"""Client de l'API publique CatFacts (exercice 1)."""

from .http_client import UpstreamError, get_json

CATFACT_URL = "https://catfact.ninja/fact"


def fetch_fact() -> dict:
    upstream = get_json(CATFACT_URL)
    data = upstream.data
    if not isinstance(data, dict) or not isinstance(data.get("fact"), str):
        raise UpstreamError("Réponse inattendue : le champ 'fact' est absent.", 502)
    return {
        "fact": data["fact"],
        "length": data.get("length"),
        "upstream": {
            "method": "GET",
            "url": upstream.url,
            "status": upstream.status_code,
            "elapsedMs": round(upstream.elapsed_ms, 1),
            "raw": data,
        },
    }

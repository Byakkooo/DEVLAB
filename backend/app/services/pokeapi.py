"""Client de la PokéAPI (exercice 2)."""

import re

from .http_client import UpstreamError, get_json

POKEAPI_URL = "https://pokeapi.co/api/v2/pokemon/{name}"
# Noms PokéAPI : lettres minuscules, chiffres et tirets (ex. "mr-mime"), ou un numéro.
VALID_NAME = re.compile(r"^[a-z0-9-]{1,40}$")

STAT_LABELS = {
    "hp": "PV",
    "attack": "Attaque",
    "defense": "Défense",
    "special-attack": "Attaque Spé.",
    "special-defense": "Défense Spé.",
    "speed": "Vitesse",
}


def normalize_name(raw: str) -> str:
    name = raw.strip().lower().replace(" ", "-")
    if not VALID_NAME.match(name):
        raise UpstreamError(
            "Nom invalide : utilisez uniquement des lettres, chiffres ou tirets.", 400
        )
    return name


def fetch_pokemon(raw_name: str) -> dict:
    name = normalize_name(raw_name)
    try:
        upstream = get_json(POKEAPI_URL.format(name=name))
    except UpstreamError as exc:
        if exc.status_code == 404:
            raise UpstreamError(f"Aucun Pokémon nommé « {name} » dans la PokéAPI.", 404) from exc
        raise

    data = upstream.data
    sprites = data.get("sprites") or {}
    artwork = ((sprites.get("other") or {}).get("official-artwork") or {}).get("front_default")
    return {
        "id": data.get("id"),
        "name": data.get("name"),
        "height": data.get("height"),  # en décimètres
        "weight": data.get("weight"),  # en hectogrammes
        "baseExperience": data.get("base_experience"),
        "sprite": sprites.get("front_default"),
        "artwork": artwork,
        "types": [t["type"]["name"] for t in data.get("types", [])],
        "abilities": [a["ability"]["name"] for a in data.get("abilities", [])],
        "stats": [
            {
                "key": s["stat"]["name"],
                "label": STAT_LABELS.get(s["stat"]["name"], s["stat"]["name"]),
                "value": s["base_stat"],
            }
            for s in data.get("stats", [])
        ],
        "upstream": {
            "method": "GET",
            "url": upstream.url,
            "status": upstream.status_code,
            "elapsedMs": round(upstream.elapsed_ms, 1),
        },
    }

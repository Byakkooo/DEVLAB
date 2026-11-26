"""Exercice 3 — Les routes « module API » (CatFacts + PokéAPI).

Contrainte du PDF : 2 à 3 routes MAXIMUM dans ce Blueprint. Ne pas en ajouter.
Navigateur → Flask (ces routes) → API externe → Flask → Navigateur.
"""

from flask import Blueprint, jsonify

from ..services.catfacts import fetch_fact
from ..services.pokeapi import fetch_pokemon

bp = Blueprint("module_api", __name__, url_prefix="/api")


@bp.get("/catfacts/fact")
def catfact():
    """Renvoie une anecdote sur les chats, obtenue depuis https://catfact.ninja/fact."""
    return jsonify(fetch_fact())


@bp.get("/pokemon/<name>")
def pokemon(name: str):
    """Renvoie nom, sprite, types et statistiques d'un Pokémon depuis la PokéAPI."""
    return jsonify(fetch_pokemon(name))

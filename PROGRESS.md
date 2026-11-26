# Avancement réel

_Dernière mise à jour : 27/11/2026 — session 2._

## Fait et vérifié

| Élément | Vérification |
|---|---|
| Backend Flask (8 Blueprints, 10 tables) | 33 tests Pytest verts, Ruff et Black propres, Bandit : 0 problème, pip-audit : aucune vulnérabilité connue |
| Routes exercice 3 (`/api/catfacts/fact`, `/api/pokemon/<name>`) | Appels réels vers catfact.ninja et pokeapi.co testés (200, 404) |
| Sécurité du Playground | Tests : métadonnées cloud, IP privée, hôte hors liste, `file://`, port local interdit, identifiants dans l'URL, boucle sur soi-même → refusés |
| Contrôles automatiques | Testés sur la référence DEVLAB (réussite) et sur un portfolio absent (échec propre) |
| Frontend (14 pages) | `tsc` sans erreur, `vite build` OK, parcours manuel de toutes les pages sans erreur console |
| Labs 1 à 4 | Testés dans le navigateur : CatFacts, recherche Pikachu + graphiques, test de route Flask, autosauvegarde README |
| Checklist, indices, palette Ctrl+K | Testés dans le navigateur |
| Modes Guidé / Expert | Écran d'accueil, menu, aides, glossaire au survol, étapes d'exercice et Playground vérifiés dans le navigateur, sans erreur console |
| `start.bat` sur un poste sans `.env` | `.env` créé, dépendances installées, interface compilée, `/health` 200, pages et API vérifiées |

## Non fait / limites connues

- Docker n'est pas installé sur le poste : aucun Dockerfile n'a encore été écrit (phase 5).
- Le dépôt Git n'a pas été initialisé : à faire par vous (voir commandes ci-dessous), c'est un objectif du module.
- Pas de tests automatisés côté frontend (envisager Vitest en phase 5).
- Le bundle Monaco est lourd (~3 Mo) mais chargé uniquement à l'ouverture d'un Workspace.
- Responsive : pensé pour un écran d'ordinateur ; vérification mobile complète prévue en phase 7.

## Prochaines tâches (ordre conseillé)

1. Vous : `git init`, premier commit, branches `main` et `develop`, push sur GitHub.
2. Vous : réaliser les exercices 1 à 4 dans votre portfolio et lancer les contrôles depuis l'onglet Tests.
3. Phase 3 : Pokémon TCG (vérifier si la clé API est requise par api.pokemontcg.io), puis TMDB.
4. Phase 5 avancée si besoin pour le projet fil rouge : Docker + GitHub Actions.

## Commandes Git suggérées (à exécuter vous-même)

```powershell
git init
git add .
git status            # vérifiez qu'aucun .env ni .db n'apparaît
git commit -m "chore: initialisation de DEVLAB (phases 1 et 2)"
git branch -M main
git switch -c develop
```

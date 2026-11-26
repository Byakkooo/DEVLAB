# Architecture de DEVLAB

## Vue d'ensemble

```
 Navigateur (React)            Backend Flask (:5050)                    Extérieur
┌────────────────────┐  /api  ┌───────────────────────────┐  HTTPS   ┌──────────────────┐
│ Vite dev :5173     │ ─────► │ Blueprints (routes/)      │ ───────► │ catfact.ninja    │
│ pages features/*   │        │   └─► services/ (métier)  │          │ pokeapi.co …     │
│ composants ui/*    │ ◄───── │        └─► http_client    │ ◄─────── └──────────────────┘
└────────────────────┘  JSON  │   └─► models (SQLAlchemy) │
                              │          └─► SQLite        │  backend/data/devlab.db
                              └───────────────────────────┘
```

Le navigateur ne parle **qu'à Flask**. Flask appelle les API externes (avec timeout), transforme les
réponses et enregistre ce qui doit l'être. C'est exactement le schéma de l'exercice 3 :
Navigateur → Flask → API externe → Flask → Navigateur.

## Backend (`backend/`)

| Dossier | Rôle | Règle |
|---|---|---|
| `app/__init__.py` | Factory `create_app()`, enregistrement des Blueprints, gestion d'erreurs JSON, en-têtes de sécurité | — |
| `app/config.py` | Lecture de l'environnement (`.env`) | aucun secret en dur |
| `app/models.py` | Tables SQLite via SQLAlchemy | requêtes paramétrées automatiquement |
| `app/content/` | Contenu pédagogique statique (exercices, roadmap, boucle DevSecOps) | versionné, pas en base |
| `app/services/` | Logique métier et clients HTTP | aucune route ici |
| `app/routes/` | Un Blueprint par ressource | routes minces, appellent les services |
| `tests/` | Pytest, `requests` remplacé par des faux | zéro appel réseau |

### Modèle de données

| Table | Contenu |
|---|---|
| `checklist_state` | Étape cochée : exercice, clé, `source` = `manual` ou `auto` |
| `exercise_state` | Indices dévoilés, solution consultée |
| `exercise_doc` | Documentation personnelle et brouillon README |
| `code_snippet` | Fichiers du Workspace modifiés |
| `test_run` | Résultat réel de chaque contrôle automatique |
| `activity` | Journal des actions (fil d'activité) |
| `task` | Tâches et échéances |
| `ai_log` | Journal d'utilisation de l'IA |
| `api_check` | Vérifications du monitoring |
| `playground_request` | Historique du Playground (sans `Authorization`) |

XP, niveaux, badges et statut des exercices ne sont **pas stockés** : ils sont recalculés depuis ces tables
(`services/progress.py`). Impossible d'avoir de l'XP sans action réelle.

### Contrôles automatiques (`services/checks.py`)

L'étudiant indique l'URL de **son** portfolio (ex. `http://127.0.0.1:5000/catfact`). DEVLAB envoie de vraies
requêtes (via le moteur sécurisé du Playground) et enregistre les résultats. Une étape de checklist n'est
validée automatiquement que si le contrôle réussit **et** que la cible n'est pas l'implémentation de référence de DEVLAB.

## Frontend (`frontend/src/`)

| Dossier | Rôle |
|---|---|
| `components/ui/` | Design system : Button, Card, Badge, Tabs, ProgressBar, Skeleton, AnimatedNumber… |
| `components/layout/` | Sidebar rétractable, palette Ctrl+K, layout et transitions de page |
| `components/` | JsonView, Markdown (sans HTML brut), RequestFlow (requête animée), CodeEditor (Monaco local), Typewriter |
| `context/` | Préférences (réduction des animations, sidebar) et notifications |
| `lib/` | Client API, types, utilitaires, hook `useApi` |
| `features/<page>/` | Une page = un dossier ; les pages sont chargées paresseusement |

## Choix techniques et justifications

| Choix | Pourquoi |
|---|---|
| Flask + Blueprints | Demandé par le cours ; simple à expliquer ; un fichier par ressource |
| SQLite + Flask-SQLAlchemy | Zéro serveur à installer ; ORM = pas d'injection SQL ; facile à migrer plus tard |
| Contenu pédagogique en Python (pas en base) | Versionné dans Git, relisible, pas de « seed » à maintenir |
| Flask sert `frontend/dist` avec gzip et cache long (`app/frontend.py`) | Un seul processus et une seule URL ; Vite reste disponible avec `start.ps1 -Dev` |
| Pas de Flask-CORS | En dev, Vite relaie `/api` (même origine) ; en Docker, nginx fera de même → surface d'attaque réduite |
| Port 5050 pour DEVLAB | Laisse 5000 au portfolio de l'étudiant pour les contrôles automatiques |
| Tailwind CSS v4 | Tokens dans `index.css` (`@theme`) ; `[data-theme="dark"]` redéfinit les variables → un seul attribut change tout le thème. Voir `docs/DESIGN.md` |
| Framer Motion seul pour l'animation | Révélations par masque, tracés SVG, parallaxe, transitions : une seule bibliothèque, pas de GSAP/Three.js en plus |
| Monaco embarqué (pas de CDN) | Fonctionne hors ligne, aucun script tiers chargé |
| Polices via `@fontsource` | Pas d'appel à Google Fonts (vie privée, hors ligne) |
| Recharts | Demandé ; utilisé seulement là où un graphique apporte une info (stats Pokémon, latence) |
| Pas d'exécution de code Python | Aucun `exec`/`eval` : le code s'exporte et se lance localement (voir SECURITY.md) |

## Évolutions prévues

- **Phase 5** : `backend/Dockerfile`, `frontend/Dockerfile` (build + nginx), `docker-compose.yml` avec volume pour
  `backend/data`, workflow GitHub Actions (Black → Ruff → Pytest → Bandit → pip-audit → Gitleaks → build → Docker Hub).
- Nouveaux modules : ajouter un fichier dans `app/content/` et l'exposer — le frontend est générique.

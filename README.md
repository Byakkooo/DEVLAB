# DEVLAB — Personal DevSecOps Laboratory

**by Raphaël**

Laboratoire personnel d'un étudiant GCS1 (Guardia Cybersecurity School) pour l'UE DevSecOps :
exercices du module **API (+ Git)**, outils de développement, progression et, à terme, projet fil rouge.

> Application **locale et pédagogique**. Ne pas l'exposer sur Internet sans analyse de risques (voir [SECURITY.md](SECURITY.md)).

## Pour tous les niveaux

Au premier lancement, DEVLAB demande votre niveau :
- **Mode guidé** (débutants) : menu réduit à l'essentiel, une aide sur chaque page, les mots techniques
  expliqués au survol, chaque exercice découpé en 5 étapes (Consigne → Comprendre → Essayer → Tester → Valider).
- **Mode expert** (à l'aise) : toutes les rubriques et toutes les options, sans aides.

Les exercices, les tests et la progression sont **identiques** dans les deux modes. On change de mode à tout
moment en bas de la barre latérale.

## Ce qui fonctionne aujourd'hui (phases 1 et 2)

| Rubrique | Contenu |
|---|---|
| Accueil (`/`) | Présentation, Atlas des notions animé, accès direct à l'exercice à reprendre |
| Mon espace (`/espace`) | Espace de travail alimenté par la base : exercices, contrôles réels, activité, tâches/échéances, état des API, boucle DevSecOps cliquable |
| Mes exercices | 9 exercices du PDF ; pour chacun : Consignes, Comprendre, Workspace, Tests, Indices, Documentation, Validation |
| Exercices 1 à 4 | Labs interactifs : CatFacts, PokéAPI (graphiques), architecture Flask (routes lues en direct), éditeur README avec export |
| API Playground | Client HTTP : GET/POST/PUT/PATCH/DELETE, params, headers, body JSON, Bearer, historique, favoris, collections, export, curl / Python |
| JSON Explorer | Validation, arbre repliable, chemin → code Python |
| Monitoring | `/health`, vérifications réelles des API, temps de réponse, historique |
| Progression | XP, niveaux et badges calculés depuis les actions réelles |
| Journal de développement | Historique automatique des actions |
| Utilisation de l'IA | Journal obligatoire, export Markdown / JSON |
| Roadmap | État réel du développement |

Les rubriques non développées (Code Workspace, Terminal/Git Academy, Quality/Security/Docker Center, Pipeline,
Knowledge, Quiz, Projet fil rouge) affichent leur **statut « Prévu — phase N »** au lieu de données simulées.

## Lancement

### Avec Docker (recommandé : Windows, macOS et Linux)

Seul prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) (ou Docker Engine sous Linux), démarré.

```bash
git clone https://github.com/Byakkooo/DEVLAB.git
cd DEVLAB
docker compose up -d --build
```

Ouvrez **http://localhost:5050**. La première construction prend quelques minutes, les suivantes quelques secondes.

| Action | Commande |
|---|---|
| Voir les journaux | `docker compose logs -f` |
| Arrêter (données conservées) | `docker compose down` |
| Mettre à jour après un `git pull` | `docker compose up -d --build` |
| Tout effacer, données comprises | `docker compose down -v` |

Ce que fait le conteneur :
- une seule image : Node compile l'interface, puis une image Python minimale la sert avec Gunicorn ;
- vos données (base SQLite et clé secrète générée au premier lancement) vivent dans le volume `devlab-data` ;
- le port n'est ouvert que sur votre machine (`127.0.0.1:5050`), pas sur le réseau ;
- le processus tourne sans droits root, avec un système de fichiers en lecture seule ;
- aucun `.env` n'est nécessaire. Pour l'exercice 6 (clé TMDB), créez-le à partir de `.env.example` : il sera lu automatiquement.

Les contrôles des exercices testent votre portfolio Flask sur le port 5000 **de votre machine** : depuis le
conteneur, DEVLAB l'atteint via `host.docker.internal:5000`. Lancez votre portfolio avec
`flask --app app run --host 0.0.0.0` pour qu'il soit joignable depuis Docker.

### Avec les scripts (sans rien taper)

| Système | Action |
|---|---|
| Windows | double-cliquez sur `start.bat` |
| Linux / macOS | `./start.sh` |

Les deux scripts utilisent Docker s'il est installé et démarré. Sinon, ils installent et lancent DEVLAB
directement avec Python 3.12+ et Node.js 20+ (environnement virtuel, dépendances, compilation : tout est
automatique). `--local` / `-Local` force le mode sans Docker, `--stop` / `-Stop` arrête le conteneur.

### Mode développement (rechargement à chaud)

```powershell
.\start.ps1 -Dev
```

Flask s'ouvre dans une deuxième fenêtre, Vite sur **http://localhost:5173** : chaque modification du frontend
s'affiche immédiatement.

> Le backend utilise le port **5050** pour laisser le port **5000** (défaut de Flask) à votre portfolio.

## Vérifications qualité et sécurité

```powershell
cd backend
.\.venv\Scripts\python -m pytest          # tests (aucun appel réseau réel)
.\.venv\Scripts\ruff check .              # lint
.\.venv\Scripts\black --check .           # formatage
.\.venv\Scripts\bandit -r app             # SAST
.\.venv\Scripts\pip-audit -r requirements.txt   # SCA (dépendances)
cd ..\frontend
npm run typecheck                          # TypeScript
npm run build                              # build de production
```

## Endpoints du backend

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | État du backend et de la base |
| GET | `/api/catfacts/fact` | **Exercice 3** — anecdote CatFacts |
| GET | `/api/pokemon/<name>` | **Exercice 3** — données PokéAPI |
| GET | `/api/exercises` · `/api/exercises/<slug>` | Liste / détail d'un exercice |
| PUT | `/api/exercises/<slug>/checklist/<item>` | Cocher une étape |
| POST | `/api/exercises/<slug>/hints/reveal` · `/solution/reveal` | Aide progressive |
| GET, PUT | `/api/exercises/<slug>/docs[/<section>]` | Documentation personnelle |
| GET, PUT, DELETE | `/api/exercises/<slug>/files[/<path>]` | Fichiers du Workspace |
| POST, GET | `/api/exercises/<slug>/checks` · `/runs` | Contrôles automatiques réels |
| GET | `/api/exercises/readme/export` | Export README.md |
| GET | `/api/dashboard` · `/api/progress` · `/api/activity` · `/api/roadmap` | Cockpit |
| CRUD | `/api/tasks` · `/api/ai-logs` | Tâches, journal IA (+ `/api/ai-logs/export`) |
| POST, GET | `/api/monitoring/run` · `/checks` | Supervision |
| POST, GET, PATCH, DELETE | `/api/playground/send` · `/history` · `/export` · `/config` | API Playground |

## Documentation du projet

[ARCHITECTURE.md](ARCHITECTURE.md) · [ROADMAP.md](ROADMAP.md) · [PROGRESS.md](PROGRESS.md) ·
[LEARNING.md](LEARNING.md) · [SECURITY.md](SECURITY.md) · [CHANGELOG.md](CHANGELOG.md)

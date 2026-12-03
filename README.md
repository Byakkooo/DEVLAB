# DEVLAB — Personal DevSecOps Laboratory

**by Raphaël**

Laboratoire personnel d'un étudiant GCS1 (Guardia Cybersecurity School) pour l'UE DevSecOps :
exercices des modules **M3 — API (+ Git)** et **M4 — Backend et base de données (SQL)**, outils de développement, progression et, à terme, projet fil rouge.

> Application **locale et pédagogique**. Ne pas l'exposer sur Internet sans analyse de risques (voir [SECURITY.md](SECURITY.md)).

## Pour tous les niveaux

Au premier lancement, DEVLAB demande votre niveau :
- **Mode guidé** (débutants) : menu réduit à l'essentiel, une aide sur chaque page, les mots techniques
  expliqués au survol, chaque exercice découpé en 5 étapes (Consigne → Comprendre → Essayer → Tester → Valider).
- **Mode expert** (à l'aise) : toutes les rubriques et toutes les options, sans aides.

Les exercices, les tests et la progression sont **identiques** dans les deux modes. On change de mode à tout
moment en bas de la barre latérale.

## Ce qui fonctionne aujourd'hui

| Rubrique | Contenu |
|---|---|
| Accueil (`/`) | Présentation, Atlas des notions animé, accès direct à l'exercice à reprendre |
| Mon espace (`/espace`) | Espace de travail alimenté par la base : exercices, contrôles réels, activité, tâches/échéances, état des API, boucle DevSecOps cliquable |
| Modules (`/modules`) | M3 et M4 avec leur progression ; DEVLAB reprend automatiquement le module en cours |
| Mes exercices | 9 exercices du module 3 et 13 du module 4, rangés par module et par partie ; pour chacun : Consignes, Comprendre, Workspace, Tests, Indices, Documentation, Validation |
| Exercices 1 à 4 | Labs interactifs : CatFacts, PokéAPI (graphiques), architecture Flask (routes lues en direct), éditeur README avec export |
| Module 4 — Backend | Quiz CRUD / méthodes HTTP corrigé par le serveur, première route Flask testée en direct |
| Module 4 — Laboratoire SQL | SQLite dans le navigateur (WebAssembly) : éditeur SQL, structure des tables, base GameShelf d'exemple ou vide, export `.sqlite`, requêtes corrigées automatiquement |
| Module 4 — Schémas interactifs | Voir une requête s'exécuter étape par étape, voir une jointure, comparer concaténation et requête paramétrée (injection SQL réelle sur une copie jetable) |
| Module 4 — GameShelf | Flask relié à SQLite : contrôles réels de `/api/jeux` et des filtres de recherche sur votre portfolio |
| API Playground | Client HTTP : GET/POST/PUT/PATCH/DELETE, params, headers, body JSON, Bearer, historique, favoris, collections, export, curl / Python |
| JSON Explorer | Validation, arbre repliable, chemin → code Python |
| Monitoring | `/health`, vérifications réelles des API, temps de réponse, historique |
| Progression | XP, niveaux et badges calculés depuis les actions réelles |
| Journal de développement | Historique automatique des actions |
| Utilisation de l'IA | Journal obligatoire, export Markdown / JSON |
| Roadmap | État réel du développement |

Les rubriques non développées (Code Workspace, Terminal/Git Academy, Quality/Security/Docker Center, Pipeline,
Knowledge, Quiz, Projet fil rouge) affichent leur **statut « Prévu — phase N »** au lieu de données simulées.

## Lancement rapide

```bash
git clone https://github.com/Byakkooo/DEVLAB.git
cd DEVLAB
docker compose up -d --build
```

Ouvrez **http://localhost:5050**. C'est tout : Docker est le seul prérequis, sur Windows, macOS et Linux.
Pas encore Docker ? Voir [Installer Docker](#2-installer-docker).

| Système | Sans taper de commande |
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
s'affiche immédiatement. Ce mode n'utilise pas Docker.

> Le backend utilise le port **5050** pour laisser le port **5000** (défaut de Flask) à votre portfolio.

---

## Docker en détail

Cette partie explique ce qui a été mis en place avec Docker, pourquoi, et comment s'en servir sur chaque système.

### 1. Pourquoi Docker

**Le problème.** Sans Docker, lancer DEVLAB demande d'installer Python 3.12, Node.js, de créer un environnement
virtuel, d'installer les dépendances des deux côtés, de compiler l'interface puis de démarrer Flask. Les commandes
diffèrent selon le système (`venv\Scripts\activate` sous Windows, `venv/bin/activate` sous Linux), les versions
installées varient d'une machine à l'autre, et le premier script de lancement ne fonctionnait que sous Windows.

**La solution.** L'application est livrée dans une **image Docker** qui contient déjà tout ce dont elle a besoin
(Python, les bibliothèques, l'interface compilée). Sur n'importe quelle machine qui a Docker, une seule commande
la construit et la lance, avec exactement les mêmes versions partout.

**Les notions utilisées**

| Notion | Définition | Dans DEVLAB |
|---|---|---|
| Image | Modèle figé d'un environnement, en lecture seule (comme une classe) | `devlab:latest`, construite à partir du `Dockerfile` |
| Conteneur | Une image en train de tourner (comme un objet créé depuis la classe) | le conteneur `devlab` |
| Dockerfile | La recette de construction de l'image, étape par étape | `Dockerfile` à la racine |
| Docker Compose | Décrit comment lancer un ou plusieurs conteneurs (ports, volumes, variables) | `compose.yaml` |
| Volume | Espace de stockage qui survit à la suppression du conteneur | `devlab-data`, monté sur `/data` |
| Port publié | Relie un port de votre machine à un port du conteneur | `127.0.0.1:5050` → `5050` |
| Healthcheck | Commande que Docker lance régulièrement pour savoir si l'application répond | appel de `/health` toutes les 30 s |
| Registry | Serveur qui stocke des images (Docker Hub) | publication prévue plus tard |

### 2. Installer Docker

Après l'installation, vérifiez dans un terminal :

```bash
docker --version
docker compose version     # doit afficher 2.24 ou plus récent
docker run --rm hello-world
```

> **Version de Compose** : `compose.yaml` utilise `env_file` avec `required: false`, qui demande **Docker
> Compose 2.24 ou plus récent**. Les anciens paquets `docker.io` / `docker-compose` de certaines distributions
> sont trop vieux : préférez les dépôts officiels de Docker ci-dessous.

<details>
<summary><strong>Windows 10 / 11</strong></summary>

1. Vérifiez que la **virtualisation** est activée : Gestionnaire des tâches → Performance → Processeur →
   « Virtualisation : Activé ». Sinon, activez-la dans le BIOS/UEFI (Intel VT-x ou AMD-V / SVM).
2. Installez WSL 2 dans un PowerShell administrateur, puis redémarrez :
   ```powershell
   wsl --install
   ```
3. Installez [Docker Desktop](https://www.docker.com/products/docker-desktop/) en laissant l'option
   « Use WSL 2 » cochée.
4. Lancez Docker Desktop et attendez que l'icône de la baleine indique « Engine running ».
5. Double-cliquez sur `start.bat`, ou lancez `docker compose up -d --build` dans le dossier DEVLAB.

</details>

<details>
<summary><strong>macOS (Intel et Apple Silicon)</strong></summary>

1. Installez [Docker Desktop pour Mac](https://www.docker.com/products/docker-desktop/) en choisissant la
   version de votre processeur (Apple Silicon pour M1 à M4, Intel sinon).
2. Lancez Docker Desktop et attendez « Engine running ».
3. Dans le dossier DEVLAB : `./start.sh`.

L'image se construit nativement sur Apple Silicon : les modules de compilation `arm64` sont présents dans
`package-lock.json`.

</details>

<details>
<summary><strong>Ubuntu (et dérivés : Linux Mint, Pop!_OS…)</strong></summary>

Méthode officielle ([documentation Docker](https://docs.docker.com/engine/install/ubuntu/)) :

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

</details>

<details>
<summary><strong>Debian et Kali Linux</strong></summary>

Même procédure qu'Ubuntu en remplaçant `ubuntu` par `debian` dans les deux URL
([documentation](https://docs.docker.com/engine/install/debian/)). Kali est basée sur Debian mais son nom de
version (`kali-rolling`) n'existe pas dans le dépôt Docker : utilisez celui de Debian stable.

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
# Debian : remplacez bookworm par $(. /etc/os-release && echo "$VERSION_CODENAME")
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian bookworm stable" \
  | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

</details>

<details>
<summary><strong>Fedora et Arch Linux</strong></summary>

- Fedora : suivez la [documentation officielle](https://docs.docker.com/engine/install/fedora/), puis
  `sudo systemctl enable --now docker`.
- Arch / Manjaro :
  ```bash
  sudo pacman -S docker docker-compose docker-buildx git
  sudo systemctl enable --now docker
  ```

</details>

**Linux : utiliser Docker sans `sudo` (facultatif)**

```bash
sudo usermod -aG docker $USER
# puis déconnectez-vous et reconnectez-vous
```

> Sécurité : être membre du groupe `docker` équivaut presque à être root (on peut lancer un conteneur qui
> monte `/`). Sur une machine partagée, gardez plutôt `sudo docker …`.

### 3. Utiliser DEVLAB avec Docker

| Action | Commande | Script |
|---|---|---|
| Construire et démarrer | `docker compose up -d --build` | `./start.sh` · `start.bat` |
| Ouvrir l'application | http://localhost:5050 | ouvert automatiquement |
| État du conteneur (et de sa santé) | `docker compose ps` | |
| Voir les journaux en direct | `docker compose logs -f` | |
| Arrêter (données conservées) | `docker compose down` | `./start.sh --stop` · `.\start.ps1 -Stop` |
| Mettre à jour après un `git pull` | `docker compose up -d --build` | `./start.sh` |
| Sauvegarder la base | `docker compose cp devlab:/data/devlab.db ./devlab-sauvegarde.db` | |
| Repartir de zéro (efface les données) | `docker compose down -v` | |

La première construction prend quelques minutes (téléchargement des images Node et Python, `npm ci`,
compilation). Les suivantes réutilisent le cache de Docker et ne prennent que quelques secondes si rien n'a changé.

**Variables facultatives.** Aucun fichier `.env` n'est nécessaire. Pour l'exercice 6 (clé TMDB) ou pour modifier
la liste des API autorisées, copiez `.env.example` en `.env` : Compose le lit automatiquement au démarrage.

### 4. Tester votre portfolio depuis DEVLAB dans Docker

Les contrôles automatiques des exercices interrogent votre portfolio Flask sur le port 5000 **de votre
machine**. Dans un conteneur, `localhost` désigne le conteneur lui-même : DEVLAB passe donc par l'alias
`host.docker.internal`, qui désigne votre machine.

1. Lancez votre portfolio en écoutant sur toutes les interfaces :
   ```bash
   flask --app app run --host 0.0.0.0
   ```
2. Dans DEVLAB, la cible proposée est déjà `http://host.docker.internal:5000/…`.
3. **Linux avec pare-feu `ufw` actif** : autorisez le réseau Docker vers le port 5000.
   ```bash
   sudo ufw allow from 172.16.0.0/12 to any port 5000
   ```

`--host 0.0.0.0` rend aussi votre portfolio visible sur le réseau local : à ne faire que sur un réseau de confiance,
et à arrêter après vos tests.

### 5. Ce qui a été fait, fichier par fichier

#### `Dockerfile` : construire l'image en deux étapes

L'image est construite en **multi-stage** : deux images successives, seule la seconde est conservée.

| Étape | Image de base | Ce qu'elle fait |
|---|---|---|
| 1. `frontend` | `node:22-slim` | copie `package.json` et `package-lock.json`, lance `npm ci` (versions exactes du verrou), copie le code React et lance `npm run build`, qui produit `dist/` |
| 2. `runtime` | `python:3.12-slim` | installe `requirements.txt` (dont Gunicorn), copie `backend/app` et `wsgi.py`, récupère **uniquement** `dist/` depuis l'étape 1 |

Ce que ça apporte :
- **Node n'est pas dans l'image finale** : elle est plus légère et contient moins de logiciels attaquables.
- **Cache efficace** : les fichiers de dépendances sont copiés avant le code. Tant qu'ils ne changent pas,
  Docker réutilise la couche déjà construite au lieu de tout réinstaller.
- **Gunicorn** remplace le serveur de développement de Flask, qui n'est pas prévu pour la production :
  `gunicorn --workers 1 --threads 8 wsgi:app`. Un seul processus avec 8 fils d'exécution, car SQLite supporte mal
  plusieurs processus qui écrivent en même temps.
- **Utilisateur dédié** `devlab` (uid 10001) : le processus ne tourne jamais en root.
- **`HEALTHCHECK`** : Docker appelle `/health` toutes les 30 secondes ; `docker compose ps` affiche `healthy`
  ou `unhealthy`.
- Variables d'environnement : `DEVLAB_DATA_DIR=/data` (où ranger la base) et `DEVLAB_FRONTEND_DIST` (où trouver
  l'interface compilée).

#### `compose.yaml` : lancer le conteneur

| Réglage | Valeur | Pourquoi |
|---|---|---|
| `build: .` / `image: devlab:latest` | | construit l'image depuis le `Dockerfile` et lui donne un nom |
| `ports` | `127.0.0.1:5050:5050` | DEVLAB n'est joignable que depuis votre ordinateur, pas depuis le Wi-Fi |
| `volumes` | `devlab-data:/data` | la base SQLite et la clé secrète survivent à `docker compose down` |
| `environment` | `DEVLAB_STUDENT_HOST: host.docker.internal` | les contrôles visent votre machine, pas le conteneur |
| `extra_hosts` | `host.docker.internal:host-gateway` | crée cet alias sous Linux (Docker Desktop le fait déjà) |
| `env_file` | `.env`, `required: false` | lit vos réglages s'ils existent, sans erreur sinon |
| `restart` | `unless-stopped` | redémarre après un plantage ou un redémarrage de Docker |
| `read_only` + `tmpfs: /tmp` | | système de fichiers en lecture seule, seuls `/data` et `/tmp` sont inscriptibles |
| `cap_drop: ALL` | | retire toutes les capacités Linux (le processus n'en a besoin d'aucune) |
| `security_opt: no-new-privileges` | | interdit de regagner des privilèges (setuid…) |

#### `.dockerignore` : ce qui n'entre jamais dans l'image

`.git`, `node_modules`, `.venv`, `frontend/dist`, la base de données, les tests, la documentation et **surtout
`.env`** : aucun secret ne peut se retrouver dans l'image, même par erreur.

#### Adaptations du backend

| Fichier | Changement | Raison |
|---|---|---|
| `backend/requirements.txt` | ajout de `gunicorn==23.0.0` (hors Windows) | serveur de production dans l'image |
| `backend/app/__init__.py` | la clé secrète Flask est générée au premier lancement et rangée dans `/data/.secret_key` (droits 600) | plus aucun `.env` à préparer, et la clé n'est jamais dans l'image ni sur GitHub |
| `backend/app/config.py` | nouvelle variable `DEVLAB_STUDENT_HOST` (par défaut `127.0.0.1`) | adresse du portfolio de l'étudiant, `host.docker.internal` dans Docker |
| `backend/app/services/playground.py` | cet hôte est accepté **uniquement** sur les ports autorisés | pas de proxy ouvert vers le réseau de la machine hôte |
| `backend/app/routes/exercises.py` | la cible par défaut des contrôles suit `DEVLAB_STUDENT_HOST` | |
| `backend/app/frontend.py` | Flask sert l'interface compilée, compressée en gzip et mise en cache | un seul conteneur, un seul port |

Trois tests Pytest couvrent ces changements (hôte autorisé seulement sur les bons ports, cible des exercices,
clé secrète générée une fois puis réutilisée).

#### Scripts de lancement

- `start.sh` (Linux, macOS) et `start.ps1` / `start.bat` (Windows) détectent Docker : s'il tourne, ils lancent
  `docker compose up -d --build`, attendent que `/health` réponde puis ouvrent le navigateur. Sinon, ils lancent
  DEVLAB sans Docker.
- `.gitattributes` force des fins de ligne Unix (LF) pour `start.sh`. Avec des fins de ligne Windows, Linux
  refuserait de l'exécuter (`bad interpreter`).

### 6. La sécurité du conteneur

| Risque | Mesure |
|---|---|
| L'application visible par tout le réseau | port publié sur `127.0.0.1` uniquement |
| Un attaquant qui prend le contrôle de l'application devient root | utilisateur non-root, `cap_drop: ALL`, `no-new-privileges` |
| Modification des fichiers de l'application | `read_only: true` ; seuls `/data` et `/tmp` sont inscriptibles |
| Secret embarqué dans l'image | `.dockerignore` exclut `.env` ; clé générée dans le volume au premier lancement |
| Outils de compilation exploitables | Node et les sources React restent dans l'étape 1, absente de l'image finale |
| Le conteneur utilisé comme passerelle vers la machine | `host.docker.internal` joignable seulement sur les ports de `PLAYGROUND_ALLOWED_LOCAL_PORTS` |

Les autres mesures de l'application (liste blanche anti-SSRF, en-têtes HTTP…) sont décrites dans [SECURITY.md](SECURITY.md).

### 7. La preuve : intégration continue GitHub Actions

Le fichier `.github/workflows/ci.yml` s'exécute à chaque push sur `main` ou `develop` et à chaque pull request,
sur un serveur Linux de GitHub :

| Job | Vérifications |
|---|---|
| Backend | Black, Ruff, Pytest, Bandit (analyse du code), pip-audit (vulnérabilités des dépendances) |
| Frontend | TypeScript, Vitest, compilation de production |
| Docker (après les deux précédents) | `docker compose up -d --build`, attente de `/health`, interface et routes React servies, API qui répond, processus non-root, **données toujours présentes après un redémarrage du conteneur** |

Les résultats sont visibles dans l'onglet **Actions** du dépôt. Rien n'est publié : l'envoi de l'image sur
Docker Hub est la prochaine étape (identifiants dans les secrets GitHub, publication seulement si tout passe).

### 8. Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `docker: command not found` | Docker n'est pas installé | voir [Installer Docker](#2-installer-docker) |
| `Cannot connect to the Docker daemon` | Docker n'est pas démarré | Windows/macOS : lancer Docker Desktop ; Linux : `sudo systemctl start docker` |
| `permission denied … /var/run/docker.sock` | utilisateur hors du groupe `docker` | `sudo usermod -aG docker $USER` puis se reconnecter, ou utiliser `sudo` |
| `env_file … required` refusé / `additional properties not allowed` | Compose trop ancien | installer Compose 2.24+ depuis les dépôts officiels |
| Docker Desktop : « Virtualization support not detected » | virtualisation désactivée | l'activer dans le BIOS/UEFI, puis `wsl --install` |
| `port is already allocated` sur 5050 | un autre DEVLAB tourne déjà | `docker compose down`, ou arrêter le DEVLAB lancé sans Docker |
| `unhealthy` dans `docker compose ps` | l'application ne démarre pas | `docker compose logs` pour lire l'erreur |
| Les contrôles n'atteignent pas mon portfolio | Flask écoute seulement sur 127.0.0.1, ou pare-feu | `flask --app app run --host 0.0.0.0` ; sous Linux voir la règle `ufw` |
| `./start.sh: Permission denied` | fichier pas exécutable | `chmod +x start.sh` |
| L'interface ne reflète pas mes modifications | image non reconstruite | `docker compose up -d --build` |

### 9. Présenter ce travail à l'oral

**En deux minutes**
1. *Problème* : installer Python, Node, un environnement virtuel et les dépendances, avec des commandes
   différentes selon le système.
2. *Solution* : une image Docker, la même commande partout : `docker compose up -d --build`.
3. *Construction* : un Dockerfile en deux étapes (Node compile, Python + Gunicorn sert) ; Compose ajoute le port
   local, le volume de données et les options de sécurité.
4. *Sécurité* : non-root, lecture seule, aucune capacité, port limité à la machine, aucun secret dans l'image.
5. *Preuve* : la CI construit et teste réellement le conteneur à chaque push (onglet Actions).

**Questions probables**

| Question | Réponse |
|---|---|
| Différence entre image et conteneur ? | L'image est le modèle figé, le conteneur est une instance en cours d'exécution. |
| Pourquoi deux étapes dans le Dockerfile ? | Pour laisser les outils de compilation hors de l'image finale : plus légère, plus sûre. |
| Pourquoi Gunicorn plutôt que `flask run` ? | Le serveur de Flask est prévu pour le développement ; Gunicorn pour la production. |
| Pourquoi un seul worker ? | SQLite supporte mal plusieurs processus qui écrivent : un seul processus, 8 threads. |
| À quoi sert le volume ? | Le conteneur est jetable ; sans volume, la base disparaîtrait à chaque `down`. |
| Pourquoi `127.0.0.1:5050` et pas `5050` ? | `5050:5050` ouvrirait DEVLAB à tout le réseau ; ici seule la machine y accède. |
| C'est quoi `host.docker.internal` ? | Le nom de la machine hôte vue depuis le conteneur, pour joindre le portfolio de l'étudiant. |
| Comment savoir si le conteneur va bien ? | Le healthcheck appelle `/health` ; `docker compose ps` affiche `healthy`. |
| Où sont les secrets ? | Nulle part dans l'image : `.env` est exclu, la clé Flask est générée dans le volume. |
| Et ensuite ? | Publier l'image sur Docker Hub depuis la CI, avec des secrets GitHub, uniquement si tous les contrôles passent. |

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

## Module 4 : comment le laboratoire SQL corrige vos requêtes

1. Votre requête s'exécute **dans votre navigateur**, sur une copie neuve de la base d'exemple GameShelf
   (SQLite compilé en WebAssembly avec `sql.js`). Rien n'est installé, rien n'est exécuté sur le serveur.
2. Seul le **résultat** (colonnes et lignes, plafonnés) est envoyé à `POST /api/exercises/<slug>/lab`.
3. Le serveur exécute sa **requête de référence**, qui ne quitte jamais le serveur, sur la même base d'exemple
   et compare : nombre de colonnes et de lignes, valeurs, ordre de tri, `JOIN` exigé quand c'est l'objectif.
4. Pour `UPDATE` et `DELETE`, le serveur compte les lignes modifiées : un `WHERE` oublié est signalé
   (« 14 lignes touchées au lieu d'une »), comme il le serait dans une vraie base.

La base de travail (« bac à sable ») est gardée dans le navigateur (`localStorage`) et s'exporte en fichier
`.sqlite`, ouvrable avec DB Browser for SQLite ou depuis votre Flask.

## Endpoints du backend

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | État du backend et de la base |
| GET | `/api/catfacts/fact` | **Exercice 3** — anecdote CatFacts |
| GET | `/api/pokemon/<name>` | **Exercice 3** — données PokéAPI |
| GET | `/api/modules` | Modules, parties et exercices |
| GET | `/api/exercises[?module=]` · `/api/exercises/<slug>` | Liste / détail d'un exercice |
| GET | `/api/exercises/sql-seed` | Script SQL de la base d'exemple GameShelf |
| POST | `/api/exercises/<slug>/quiz` | Correction d'un quiz (réponses jamais envoyées au navigateur) |
| POST | `/api/exercises/<slug>/lab` | Correction d'un résultat du laboratoire SQL |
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

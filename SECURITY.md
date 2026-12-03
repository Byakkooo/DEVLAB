# Politique de sécurité de DEVLAB

## Périmètre

DEVLAB est une application **locale et pédagogique**. Le backend écoute sur `127.0.0.1` uniquement.
Il n'a ni authentification ni gestion multi-utilisateur : **ne l'exposez pas sur un réseau** (Wi-Fi d'école,
Internet) sans une analyse de risques préalable.

## Mesures en place

| Risque | Mesure | Où |
|---|---|---|
| SSRF (le Playground utilisé comme proxy vers le réseau interne) | Liste blanche d'hôtes, ports localhost limités, refus des IP privées/locales après résolution DNS, pas de suivi de redirection, schémas http/https uniquement, refus de `user:pass@` | `services/playground.py` + tests |
| Appel en boucle sur soi-même | `/api/playground/*` refusé comme cible | idem |
| Déni de service par API lente | Timeout systématique (`HTTP_TIMEOUT`), taille de réponse plafonnée à 2 Mo | `services/http_client.py`, `playground.py` |
| Fuite de secrets | `.env` ignoré par Git ; `Authorization` jamais stocké ; paramètres/headers contenant `token`, `key`, `secret`… masqués dans l'historique ; token remplacé par `<VOTRE_TOKEN>` dans le code généré | `routes/playground.py`, `codegen.ts` |
| Injection SQL | ORM SQLAlchemy (requêtes paramétrées) | `models.py` |
| Laboratoire SQL (module 4) | Le SQL de l'étudiant s'exécute uniquement dans son navigateur (SQLite WebAssembly) ; le serveur ne reçoit que des résultats (≤ 500 lignes, ≤ 40 colonnes, valeurs simples) et exécute seulement ses propres requêtes de référence sur une base en mémoire ; références et réponses des quiz jamais envoyées au navigateur | `services/sql_lab.py`, `routes/exercises.py` + tests |
| XSS | React échappe le texte ; Markdown rendu sans HTML brut ; Jinja recommandé dans les solutions | `components/Markdown.tsx` |
| Exécution de code arbitraire | Aucun `exec`, `eval`, `subprocess` déclenché par HTTP ; le code du Workspace est seulement stocké | tout le backend |
| Fuite d'informations techniques | Erreurs renvoyées en JSON générique, trace uniquement dans les logs serveur | `app/__init__.py` |
| Clickjacking / sniffing | En-têtes `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` | `app/__init__.py` |
| Saisies invalides | Validation des noms de Pokémon (regex), noms de fichiers, dates, longueurs maximales | routes / services |
| Dépendances vulnérables | Versions épinglées ; `pip-audit` exécuté à chaque push par la CI | `requirements.txt`, `.github/workflows/ci.yml` |
| Scripts tiers | Monaco et polices embarqués localement (pas de CDN) | frontend |

## Conteneur Docker

- Port publié uniquement sur `127.0.0.1` : DEVLAB n'est pas joignable depuis le réseau local.
- Processus non-root (`uid 10001`), système de fichiers en lecture seule (`read_only`), `cap_drop: ALL`,
  `no-new-privileges` ; seul `/data` (volume) et `/tmp` (tmpfs) sont inscriptibles.
- Image sans Node, sans tests, sans `.env` (`.dockerignore`) ; la clé secrète est générée dans le volume.
- `host.docker.internal` n'est joignable que sur les ports de `PLAYGROUND_ALLOWED_LOCAL_PORTS`.

## Limites connues (assumées)

- Pas d'authentification : toute personne ayant accès à `127.0.0.1:5050` sur la machine peut lire/modifier les données.
- Pas de limitation de débit (rate limiting) : inutile en local, à ajouter avant toute exposition.
- Protection DNS rebinding partielle : la résolution est vérifiée avant l'appel, mais `requests` résout à nouveau
  (fenêtre TOCTOU). Acceptable pour une liste blanche de domaines publics connus.
- `localhost:<port autorisé>` est joignable par le Playground : c'est voulu (tester vos propres API).
- Hors Docker, DEVLAB tourne sur le serveur de développement de Flask ; dans l'image Docker, il est servi par Gunicorn.

## Secrets

- Ne jamais committer `.env`. Vérifier `git status` avant chaque commit.
- Gitleaks sera intégré à la CI en phase 5. En attendant : `gitleaks detect` si installé.
- Si un secret est poussé par erreur : **le révoquer immédiatement** chez le fournisseur, puis nettoyer l'historique.

## Signaler un problème

Projet personnel : notez le problème dans le Journal des erreurs / PROGRESS.md et corrigez-le avant tout partage.

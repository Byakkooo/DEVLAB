# Changelog

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

## [0.5.1] — 2026-12-03 — Schémas interactifs du module 4

### Ajouté
- « Voir une requête s'exécuter » (S3, S4, S10) : on compose SELECT / WHERE / ORDER BY / LIMIT et on suit les
  lignes étape par étape, dans l'ordre où SQLite les traite (FROM d'abord, SELECT en dernier).
- « Voir une jointure » (S11) : un trait par jeu relie `utilisateur_id` à `utilisateurs.id` ; option « jeu sans
  propriétaire » pour voir ce que JOIN écarte.
- « Concaténer ou paramétrer » (S7, S9) : la même saisie exécutée dans les deux versions de la requête, avec les
  saisies piégées `' OR 1=1 --` et `UNION SELECT` ; les instructions enchaînées sont refusées comme le fait `sqlite3`.
- Tous les résultats affichés sont calculés par SQLite sur une copie de la base d'exemple, dans le navigateur.

## [0.5.0] — 2026-12-03 — Module 4 : Backend et BDD (SQL)

### Ajouté
- Notion de **module** : M3 (API + Git) et M4 (Backend et BDD), page Modules, onglets par module dans la liste
  des exercices, Atlas et « où reprendre » qui suivent le module en cours, codes d'exercice (B1, S3…).
- 13 exercices du module 4 en trois parties : Backend (B1–B2), SQL (S1–S5), GameShelf (S6–S11).
- **Laboratoire SQL** : SQLite dans le navigateur (`sql.js`), éditeur Monaco, structure des tables (clés
  primaires et étrangères), base d'exemple GameShelf ou base vide, export `.sqlite`, messages d'erreur expliqués.
- Correction côté serveur (`services/sql_lab.py`) : la requête de référence reste sur le serveur, seul le
  résultat est comparé ; détection d'un `UPDATE` / `DELETE` sans `WHERE` ; vérification de structure et de données.
- Quiz corrigé par le serveur (B1), contrôles réels de la première route, de `/api/jeux` et des filtres GameShelf.
- Badges CRUD, SQL et GameShelf ; branche de compétences « Bases de données » ; 8 mots ajoutés au glossaire.
- Tests : `tests/test_module_bdd.py` (15 tests Pytest) et Atlas vérifié module par module (Vitest).

## [0.4.1] — 2026-12-02

### Documentation
- README : section « Docker en détail » (notions, installation Windows / macOS / Ubuntu / Debian / Kali / Fedora /
  Arch, utilisation, portfolio via `host.docker.internal`, explication fichier par fichier, sécurité, CI,
  dépannage, préparation de l'oral).

## [0.4.0] — 2026-12-02 — Docker

### Ajouté
- `Dockerfile` (construction en deux étapes, Gunicorn, utilisateur non-root, healthcheck) et `compose.yaml`
  (port limité à 127.0.0.1, volume de données, lecture seule, aucune capacité Linux).
- `start.sh` pour Linux et macOS ; `start.sh` et `start.ps1` utilisent Docker automatiquement s'il est disponible.
- Clé secrète Flask générée au premier lancement et conservée dans le dossier de données (plus de `.env` obligatoire).
- `DEVLAB_STUDENT_HOST` : depuis Docker, contrôles et testeur d'API atteignent le portfolio de l'hôte
  (`host.docker.internal`), toujours limité aux ports autorisés.
- Workflow GitHub Actions `ci.yml` : tests, lint, Bandit, pip-audit, build frontend, puis construction et essai
  réel du conteneur (santé, interface, API, utilisateur non-root, persistance après redémarrage).

## [0.3.0] — 2026-11-27 — Refonte « Carnet de laboratoire »

### Ajouté
- Nouvelle direction artistique documentée dans `docs/DESIGN.md` (audit, 3 concepts, design system).
- Thèmes **Papier** (clair, par défaut) et **Nuit** (sombre), ou suivi du système ; tous les composants,
  graphiques et l'éditeur Monaco suivent le thème via des variables CSS.
- Page d'accueil (`/`) : titre révélé par masque, souligné manuscrit, **Atlas des notions** (animation signature),
  méthode en 4 temps, trajet d'une requête animé, index des outils réellement disponibles.
- **Atlas des notions** : 20 notions reliées, état déduit de la progression réelle, parallaxe, accessible au clavier.
- Lecture longue pour « Comprendre » : sommaire collant qui suit la lecture, progression, serif 18 px.
- Retours de test encourageants (coche tracée à l'encre, « Pas encore. Lisons ce qui bloque. » + lien vers les indices).
- Navigation mobile (tiroir), lien d'évitement « Aller au contenu », fil de progression de navigation.
- Tests frontend Vitest (Atlas, génération de code, glossaire).
- Compression gzip et cache long des fichiers compilés servis par Flask (`backend/app/frontend.py`).

### Modifié
- Le tableau de bord devient **Mon espace** (`/espace`) : « où reprendre » en premier, puis Atlas, index des exercices, journal.
- Composants : filets plutôt que cartes, étiquettes mono, titres serif, onglets soulignés au vermillon, icônes décoratives retirées des titres.
- Polices : Instrument Sans, Newsreader et JetBrains Mono (Inter retiré).

### Corrigé
- `text-base` utilisé comme couleur (conflit avec la taille de police Tailwind).
- Décalage de mise en page au chargement (CLS 0,46 → 0) causé par l'animation de largeur de la barre latérale.
- Attributs ARIA interdits, dialogue sans nom accessible, contrastes insuffisants, meta description et robots.txt absents.

## [0.2.0] — 2026-11-27

### Ajouté
- Deux modes d'affichage, au choix dès le premier lancement et modifiables à tout moment :
  **Guidé** (menu réduit, aides par page, mots techniques expliqués au survol, exercices en 5 étapes
  numérotées avec bouton « Étape suivante », options avancées masquées) et **Expert** (interface complète).
- Lancement en une action : `start.bat` / `start.ps1` (installation automatique, `.env` avec clé aléatoire,
  compilation, ouverture du navigateur) et mode `-Dev` avec rechargement à chaud.
- Flask sert le frontend compilé : une seule adresse (`http://127.0.0.1:5050`).
- Signature « by Raphaël » (barre latérale, README, métadonnées).

## [0.1.0] — 2026-11-25

### Ajouté
- Backend Flask : factory, 8 Blueprints, 10 tables SQLite, gestion d'erreurs JSON, en-têtes de sécurité, `/health`.
- Routes de l'exercice 3 : `GET /api/catfacts/fact`, `GET /api/pokemon/<name>`.
- Système d'exercices : 9 exercices du PDF, onglets Consignes / Comprendre / Workspace / Tests / Indices /
  Documentation / Validation ; contenu complet pour les exercices 1 à 4.
- Contrôles automatiques réels des exercices 1 à 4, distinction « déclaré » / « validé par test ».
- Labs : CatFacts, PokéAPI (radar + barres), visualiseur d'architecture Flask, éditeur README avec export.
- API Playground sécurisé (liste blanche anti-SSRF), historique, favoris, collections, export, curl / Python.
- Monitoring, JSON Explorer, progression (XP / niveaux / badges calculés), journal de développement,
  journal IA avec export, roadmap, paramètres (réduction des animations), palette Ctrl+K.
- 32 tests Pytest, configuration Ruff / Black / Bandit.
- Fichiers de suivi : README, ROADMAP, PROGRESS, ARCHITECTURE, LEARNING, CHANGELOG, SECURITY.

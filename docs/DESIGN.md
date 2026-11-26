# DEVLAB — Direction artistique & design system

## 1. Audit de la version précédente (v0.2)

Observé dans le navigateur et mesuré dans le code (`frontend/src`) :

| Constat | Mesure | Pourquoi ça fait « généré par IA » |
|---|---|---|
| Palette « cyber » : fond bleu nuit, vert néon `#00E5A0`, violet, quadrillage, halo | 55 couleurs codées en dur dans 8 fichiers | C'est le thème par défaut de 90 % des dashboards générés ; aucune identité |
| Tout est une carte | 72 `<Card>`, 87 `rounded`, même rayon partout | Composition en mosaïque de boîtes identiques, aucune hiérarchie |
| Une icône devant chaque titre, des badges partout | 40 imports d'icônes, 31 `<Badge>` | Bruit visuel, icônes décoratives sans fonction |
| Typographie unique (Inter) en petites tailles | titres 24 px max | Aucune voix éditoriale, contenu long pénible à lire |
| Grilles symétriques de KPI | 4 tuiles identiques en tête de page | Template SaaS, pas une réponse au besoin « où je reprends ? » |
| Pas de page d'accueil : on arrive sur un tableau de chiffres | — | Pas de « première impression », pas d'histoire |
| Barre latérale fixe de 248 px | inutilisable sous 768 px | Pas de responsive réel |
| Bug : `text-base` utilisé comme couleur | 6 occurrences | Conflit avec la taille de police Tailwind `text-base` |
| Composants trop gros | Dashboard 423 l., Playground 551 l. | Difficiles à maintenir |
| Pas de thème clair, pas de tests frontend | — | — |

Points forts conservés : architecture par fonctionnalités, données réelles uniquement, modes Guidé / Expert,
chargement paresseux des pages, réduction des animations.

## 2. Trois directions explorées

### A. « Terminal brut »
Monochrome noir/blanc, tout en police mono, grilles visibles, typographie géante, esthétique hacker.
*Pour* : cohérent avec la cybersécurité. *Contre* : intimidant pour les débutants, fatigant à lire longtemps,
et c'est un cliché du domaine.

### B. « Cartographie »
Fond sombre, lignes topographiques, les notions sont des territoires sur une carte qu'on explore.
*Pour* : métaphore forte de l'exploration. *Contre* : sombre et décoratif, peu lisible pour le contenu long,
risque de « jeu vidéo » infantilisant.

### C. « Carnet de laboratoire » — **retenue**
Le produit est un *laboratoire* : on l'habille comme le carnet d'un chercheur. Papier chaud, encre profonde,
typographie éditoriale serif pour la pensée, mono pour les mesures et étiquettes, un seul accent vermillon
comme le crayon rouge des annotations. Les expériences sont numérotées, les figures légendées, les notions
reliées entre elles dans un **Atlas** qui se dessine à l'encre à mesure que l'étudiant progresse.

*Pourquoi elle* : adulte et sérieuse (enseignement supérieur), excellente pour la lecture longue,
reconnaissable sans logo (papier + serif + vermillon + étiquettes mono), et la métaphore « laboratoire »
est déjà le nom du produit. Inspirée de la retenue éditoriale de la référence principale (grande serif,
un champ de couleur profond, un unique accent chaud, beaucoup d'air), sans la copier.

## 3. Design system

Tout est centralisé dans `frontend/src/index.css` (`@theme` + variables par thème).

### Couleurs (contrastes calculés, WCAG AA ≥ 4,5:1 sur leurs fonds)

| Rôle | Token Tailwind | Papier (clair) | Nuit (sombre) |
|---|---|---|---|
| Fond de page | `base` | `#F4F1EA` | `#101413` |
| Surface surélevée (panneaux) | `card` | `#FBFAF6` | `#171C1B` |
| Surface creuse (champs) | `surface` | `#EAE5D9` | `#0B0E0D` |
| Encre (texte) | `fg` | `#161A19` | `#E8ECE8` |
| Texte secondaire | `muted` | `#474E4B` | `#AEB6B2` |
| Texte discret | `faint` | `#5B625E` | `#8C9590` |
| Filets | `line` / `line-soft` | `#D8D2C4` / `#E5E0D4` | `#2A3230` / `#1F2625` |
| Encre profonde (action principale, réussite) | `accent` | `#1D6A5B` | `#5CC2A6` |
| Vermillon (signature, position actuelle) | `signal` | `#B8391A` | `#F0734F` |
| Information | `info` | `#2B57AE` | `#8AA8F5` |
| Progression / XP | `violet` | `#6B4A86` | `#B79AD8` |
| Erreur | `danger` | `#B0281C` | `#F07466` |
| Avertissement | `warn` | `#8A5A06` | `#DDAA50` |
| Champ profond (hero, encarts forts) | `deep` | `#0E3B36` | `#0C2E2A` |

Règle : le vermillon est **rare** (marque, position actuelle, notions acquises dans l'Atlas,
soulignés manuscrits). Jamais de dégradé décoratif.

### Typographies

| Usage | Police | Pourquoi |
|---|---|---|
| Titres, citations, lecture longue | **Newsreader** (serif à tailles optiques) | Voix éditoriale, excellente lisibilité en paragraphe |
| Interface | **Instrument Sans** | Grotesque sobre, moins générique qu'Inter |
| Code, mesures, étiquettes | **JetBrains Mono** | Lisibilité du code, caractère « instrument de mesure » |

Échelle : 12 · 13 · 14 · 16 · 18 (lecture) · 22 · 30 · 44 · 64 · 88 px. Titres serif en interlignage serré (1.05).

### Composition et grilles
- Grille de 12 colonnes, gouttière 24 px ; contenu de lecture limité à 68 caractères.
- Espacements sur une base de 4 px : 4, 8, 12, 16, 24, 32, 48, 72, 112.
- **Filets plutôt que boîtes** : les sections sont séparées par des lignes de 1 px ; les panneaux encadrés
  sont réservés aux zones interactives (éditeur, labs, formulaires).
- Rayons : 2 px (champs, boutons), 6 px (panneaux) — jamais de pilule sauf les interrupteurs.
- Asymétrie volontaire : titre à gauche sur 7 colonnes, marge d'annotation à droite.

### Formes signatures
- **Étiquette de spécimen** : `EX—01`, `FIG. 02`, mono en capitales, espacement large.
- **Souligné manuscrit** vermillon (tracé SVG animé) sur un mot clé par page maximum.
- **Repères d'angle** (petites équerres) sur les zones de travail, comme une platine de microscope.
- **L'Atlas** : réseau de notions dessiné à l'encre.

### Iconographie
Lucide, trait 1,5 px, 16 px, couleur du texte. Une icône n'apparaît que si elle aide à identifier une action
ou un état (statut, bouton), jamais en décoration de titre.

### Mouvement (3 intensités)
| Contexte | Intensité | Exemples |
|---|---|---|
| Découverte (accueil) | Ambitieuse | Révélation des titres par masque, Atlas tracé à l'encre, parallaxe des nœuds à la souris |
| Navigation | Fluide | Transition de page (fondu + glissement 8 px, 220 ms), soulignement d'onglet partagé |
| Travail (exercices, lecture) | Discrète | ≤ 200 ms, coche tracée à l'encre à la validation, aucune animation bloquante |

Courbe unique : `cubic-bezier(0.22, 1, 0.36, 1)`. `prefers-reduced-motion` et le réglage DEVLAB coupent
toutes les animations non essentielles ; aucun contenu n'attend la fin d'une animation.

### Thèmes
« Papier » par défaut (lecture), « Nuit » pour le travail tardif, ou « Système ». Les couleurs sont des
variables CSS : un seul attribut `data-theme` sur `<html>` change tout le site (graphiques et éditeur inclus).

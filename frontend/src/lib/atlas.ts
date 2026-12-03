/**
 * Atlas des notions : chaque notion est enseignée par un ou plusieurs exercices.
 * Son état est DÉDUIT de la progression réelle (aucune donnée inventée) :
 * - "acquired" : tous les exercices qui l'enseignent sont terminés ;
 * - "progress" : au moins un de ces exercices est commencé ;
 * - "todo"     : pas encore abordée.
 * Les coordonnées (viewBox 1000 × 560) suivent l'ordre du module, de gauche à droite.
 */
import type { ExerciseStatus, ModuleKey } from "./types";

export type Concept = {
  id: string;
  label: string;
  x: number;
  y: number;
  exercises: string[];
  definition: string;
};

export type ConceptState = "acquired" | "progress" | "todo";

/** Code d'exercice affiché (« Ex. 01 », « Ex. S3 ») pour chaque slug. */
export const EXERCISE_CODES: Record<string, string> = {
  catfacts: "01",
  pokeapi: "02",
  "flask-routes": "03",
  readme: "04",
  "pokemon-tcg": "05",
  tmdb: "06",
  bank: "07",
  "secure-todo": "08",
  "free-api": "09",
  "bdd-crud-http": "B1",
  "bdd-premiere-route": "B2",
  "sql-creer-base": "S1",
  "sql-inserer": "S2",
  "sql-lire-trier": "S3",
  "sql-lire-trier-bonus": "S4",
  "sql-modifier-supprimer": "S5",
  "sql-flask": "S6",
  "sql-formulaire": "S7",
  "sql-modifier-supprimer-site": "S8",
  "sql-recherche": "S9",
  "sql-top5": "S10",
  "sql-jointures": "S11",
};

const API_CONCEPTS: Concept[] = [
  { id: "api", label: "API", x: 70, y: 280, exercises: ["catfacts"], definition: "Un programme qui répond aux questions d'autres programmes." },
  { id: "http", label: "HTTP", x: 165, y: 175, exercises: ["catfacts"], definition: "Le protocole des échanges requête → réponse sur le web." },
  { id: "get", label: "GET", x: 175, y: 380, exercises: ["catfacts"], definition: "La méthode pour lire une ressource sans la modifier." },
  { id: "json", label: "JSON", x: 290, y: 265, exercises: ["catfacts", "pokeapi"], definition: "Le format texte des données échangées ; un dict en Python." },
  { id: "status", label: "Codes HTTP", x: 280, y: 110, exercises: ["catfacts", "pokeapi"], definition: "200 OK, 404 introuvable, 500 erreur serveur…" },
  { id: "requests", label: "requests", x: 300, y: 450, exercises: ["catfacts", "pokeapi"], definition: "La bibliothèque Python qui envoie les requêtes." },
  { id: "timeout", label: "Timeout", x: 410, y: 500, exercises: ["catfacts"], definition: "Ne jamais attendre une API indéfiniment." },
  { id: "url", label: "URL dynamique", x: 420, y: 345, exercises: ["pokeapi"], definition: "Construire l'adresse à partir d'une saisie validée." },
  { id: "flask", label: "Flask", x: 470, y: 185, exercises: ["flask-routes"], definition: "Le framework Python qui fait tourner votre serveur." },
  { id: "route", label: "Routes", x: 575, y: 285, exercises: ["flask-routes"], definition: "Un chemin + une méthode → une fonction Python." },
  { id: "proxy", label: "Appel côté serveur", x: 600, y: 120, exercises: ["flask-routes"], definition: "Navigateur → Flask → API : secrets et erreurs gérés au même endroit." },
  { id: "markdown", label: "Markdown", x: 560, y: 450, exercises: ["readme"], definition: "Écrire du texte mis en forme avec des symboles simples." },
  { id: "readme", label: "README", x: 675, y: 400, exercises: ["readme"], definition: "La porte d'entrée de votre dépôt GitHub." },
  { id: "pagination", label: "Pagination", x: 700, y: 205, exercises: ["pokemon-tcg", "tmdb"], definition: "Découper un grand résultat en pages." },
  { id: "secrets", label: "Clés & secrets", x: 800, y: 120, exercises: ["tmdb"], definition: "Une clé d'API vit dans .env, jamais dans le code." },
  { id: "tests", label: "Tests", x: 790, y: 300, exercises: ["tmdb", "secure-todo"], definition: "Vérifier automatiquement que le code fait ce qu'il doit." },
  { id: "rest", label: "REST / CRUD", x: 795, y: 470, exercises: ["bank"], definition: "Créer, lire, modifier, supprimer des ressources." },
  { id: "jwt", label: "JWT", x: 905, y: 215, exercises: ["secure-todo"], definition: "Un jeton signé qui prouve qui vous êtes." },
  { id: "hash", label: "Hachage", x: 920, y: 365, exercises: ["secure-todo"], definition: "Stocker un mot de passe sans pouvoir le relire." },
  { id: "design", label: "Concevoir une API", x: 930, y: 500, exercises: ["free-api"], definition: "Du problème aux ressources, routes et règles." },
];

/** Liens « cette notion s'appuie sur… » (ordre pédagogique). */
const API_LINKS: [string, string][] = [
  ["api", "http"],
  ["api", "get"],
  ["http", "status"],
  ["http", "json"],
  ["get", "json"],
  ["get", "requests"],
  ["requests", "timeout"],
  ["json", "url"],
  ["requests", "url"],
  ["status", "flask"],
  ["json", "flask"],
  ["flask", "route"],
  ["flask", "proxy"],
  ["route", "markdown"],
  ["markdown", "readme"],
  ["route", "readme"],
  ["proxy", "pagination"],
  ["route", "pagination"],
  ["proxy", "secrets"],
  ["pagination", "tests"],
  ["secrets", "jwt"],
  ["tests", "jwt"],
  ["tests", "rest"],
  ["readme", "rest"],
  ["jwt", "hash"],
  ["rest", "design"],
  ["hash", "design"],
];

/** Module 4 : du CRUD côté backend jusqu'aux jointures SQL. */
const BDD_CONCEPTS: Concept[] = [
  { id: "crud", label: "CRUD", x: 70, y: 280, exercises: ["bdd-crud-http"], definition: "Create, Read, Update, Delete : les quatre opérations de toute application." },
  { id: "methodes", label: "Méthodes HTTP", x: 175, y: 150, exercises: ["bdd-crud-http"], definition: "GET lit, POST crée, PUT/PATCH modifient, DELETE supprime." },
  { id: "codes", label: "Codes de statut", x: 180, y: 410, exercises: ["bdd-crud-http"], definition: "200, 201, 400, 404, 500 : ce que la réponse veut dire." },
  { id: "route", label: "Route Flask", x: 300, y: 270, exercises: ["bdd-premiere-route"], definition: "Une URL et une méthode associées à une fonction Python." },
  { id: "jsonify", label: "jsonify", x: 320, y: 110, exercises: ["bdd-premiere-route"], definition: "Transforme un dictionnaire ou une liste Python en réponse JSON." },
  { id: "persistance", label: "Persistance", x: 300, y: 470, exercises: ["sql-creer-base"], definition: "Une donnée qui survit à l'arrêt du programme, car stockée sur le disque." },
  { id: "table", label: "Tables", x: 430, y: 370, exercises: ["sql-creer-base"], definition: "Une feuille de données : colonnes = caractéristiques, lignes = enregistrements." },
  { id: "pk", label: "Clé primaire", x: 450, y: 510, exercises: ["sql-creer-base"], definition: "Un identifiant unique et définitif pour chaque ligne." },
  { id: "fk", label: "Clé étrangère", x: 590, y: 470, exercises: ["sql-creer-base"], definition: "Une colonne qui pointe vers la clé primaire d'une autre table." },
  { id: "insert", label: "INSERT INTO", x: 450, y: 220, exercises: ["sql-inserer"], definition: "Ajouter une ligne dans une table." },
  { id: "params", label: "Requêtes paramétrées", x: 560, y: 100, exercises: ["sql-inserer", "sql-formulaire"], definition: "Les ? remplacent les valeurs : aucune saisie ne devient du SQL (anti-injection)." },
  { id: "select", label: "SELECT", x: 570, y: 310, exercises: ["sql-lire-trier"], definition: "Lire des colonnes d'une table." },
  { id: "where", label: "WHERE", x: 690, y: 400, exercises: ["sql-lire-trier", "sql-lire-trier-bonus"], definition: "Ne garder que les lignes qui respectent une condition." },
  { id: "order", label: "ORDER BY · LIMIT", x: 690, y: 230, exercises: ["sql-lire-trier", "sql-top5"], definition: "Trier les résultats, puis n'en garder que les premiers." },
  { id: "update", label: "UPDATE · DELETE", x: 800, y: 500, exercises: ["sql-modifier-supprimer"], definition: "Modifier ou supprimer des lignes. Toujours avec un WHERE." },
  { id: "flaskdb", label: "Flask ↔ SQLite", x: 720, y: 90, exercises: ["sql-flask"], definition: "Une route qui interroge la base et renvoie les lignes en JSON." },
  { id: "post", label: "Formulaire POST", x: 850, y: 170, exercises: ["sql-formulaire"], definition: "Le navigateur envoie un jeu, Flask valide puis l'insère." },
  { id: "crudsite", label: "CRUD complet", x: 920, y: 300, exercises: ["sql-modifier-supprimer-site"], definition: "Créer, lire, modifier et supprimer depuis l'interface." },
  { id: "filtres", label: "Filtres", x: 810, y: 350, exercises: ["sql-recherche"], definition: "Des paramètres d'URL qui construisent un WHERE adapté." },
  { id: "top5", label: "Top 5", x: 920, y: 80, exercises: ["sql-top5"], definition: "Les cinq jeux les mieux notés : ORDER BY note DESC LIMIT 5." },
  { id: "join", label: "JOIN … ON", x: 930, y: 470, exercises: ["sql-jointures"], definition: "Rassembler les lignes de deux tables qui se correspondent." },
];

const BDD_LINKS: [string, string][] = [
  ["crud", "methodes"],
  ["crud", "codes"],
  ["methodes", "route"],
  ["codes", "route"],
  ["route", "jsonify"],
  ["route", "persistance"],
  ["persistance", "table"],
  ["table", "pk"],
  ["pk", "fk"],
  ["table", "insert"],
  ["insert", "params"],
  ["table", "select"],
  ["select", "where"],
  ["select", "order"],
  ["where", "update"],
  ["fk", "join"],
  ["select", "join"],
  ["jsonify", "flaskdb"],
  ["route", "flaskdb"],
  ["flaskdb", "post"],
  ["params", "post"],
  ["post", "crudsite"],
  ["update", "crudsite"],
  ["where", "filtres"],
  ["flaskdb", "filtres"],
  ["order", "top5"],
];

export const ATLASES: Record<ModuleKey, { concepts: Concept[]; links: [string, string][] }> = {
  api: { concepts: API_CONCEPTS, links: API_LINKS },
  bdd: { concepts: BDD_CONCEPTS, links: BDD_LINKS },
};

/** Compatibilité : l'Atlas du module API. */
export const CONCEPTS = API_CONCEPTS;
export const LINKS = API_LINKS;

export function conceptState(concept: Concept, statuses: Record<string, ExerciseStatus | undefined>): ConceptState {
  const values = concept.exercises.map((slug) => statuses[slug] ?? "todo");
  if (values.every((v) => v === "done")) return "acquired";
  if (values.some((v) => v !== "todo")) return "progress";
  return "todo";
}

export function atlasSummary(statuses: Record<string, ExerciseStatus | undefined>, module: ModuleKey = "api") {
  const { concepts } = ATLASES[module];
  const states = concepts.map((c) => conceptState(c, statuses));
  const next = concepts.find((_concept, i) => states[i] !== "acquired");
  return {
    states,
    acquired: states.filter((s) => s === "acquired").length,
    inProgress: states.filter((s) => s === "progress").length,
    total: concepts.length,
    nextId: next?.id ?? null,
  };
}

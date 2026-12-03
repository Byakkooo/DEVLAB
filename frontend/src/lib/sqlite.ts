/**
 * SQLite dans le navigateur (sql.js, WebAssembly servi localement).
 * Le SQL de l'étudiant ne quitte jamais cette page pour être exécuté : seul le RÉSULTAT est envoyé
 * au serveur, qui le compare à ses propres requêtes de référence.
 */
import type { Database, QueryExecResult, SqlJsStatic } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";
import { api } from "./api";

let engine: Promise<SqlJsStatic> | null = null;
let seedSql: Promise<string> | null = null;
const SANDBOX_KEY = "devlab.gameshelf.sandbox";

export function loadSqlJs(): Promise<SqlJsStatic> {
  engine ??= import("sql.js").then((module) => module.default({ locateFile: () => wasmUrl }));
  return engine;
}

function loadSeed(): Promise<string> {
  seedSql ??= api.get<{ sql: string }>("/api/exercises/sql-seed").then((r) => r.sql);
  return seedSql;
}

function withForeignKeys(db: Database): Database {
  db.run("PRAGMA foreign_keys = ON;");
  return db;
}

/** Nouvelle copie de la bibliothèque d'exemple (identique à celle du serveur). */
export async function createSeedDb(): Promise<Database> {
  const [SQL, seed] = await Promise.all([loadSqlJs(), loadSeed()]);
  const db = withForeignKeys(new SQL.Database());
  db.exec(seed);
  return db;
}

export async function createEmptyDb(): Promise<Database> {
  const SQL = await loadSqlJs();
  return withForeignKeys(new SQL.Database());
}

// ------------------------------------------------------------------ Base personnelle (bac à sable)

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array {
  const binary = atob(text);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export async function openSandbox(): Promise<Database> {
  const SQL = await loadSqlJs();
  const saved = localStorage.getItem(SANDBOX_KEY);
  if (saved) {
    try {
      return withForeignKeys(new SQL.Database(fromBase64(saved)));
    } catch {
      localStorage.removeItem(SANDBOX_KEY);
    }
  }
  return withForeignKeys(new SQL.Database());
}

export function saveSandbox(db: Database) {
  try {
    localStorage.setItem(SANDBOX_KEY, toBase64(db.export()));
  } catch {
    /* quota dépassé : la base reste utilisable pendant la session */
  }
  // export() réinitialise certains réglages de connexion
  db.run("PRAGMA foreign_keys = ON;");
}

export function downloadDatabase(db: Database, filename = "gameshelf.sqlite") {
  const blob = new Blob([db.export() as BlobPart], { type: "application/vnd.sqlite3" });
  db.run("PRAGMA foreign_keys = ON;");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------------ Exécution

export type SqlOutcome =
  | { ok: true; results: QueryExecResult[]; changes: number }
  | { ok: false; error: string; hint: string };

/** Traduit les messages SQLite les plus courants en explications pour débutant. */
export function explainError(message: string): string {
  const m = message.toLowerCase();
  const name = message.split(":").slice(1).join(":").trim();
  if (m.includes("no such table")) return `La table « ${name} » n'existe pas (encore). Créez-la avec CREATE TABLE, ou vérifiez l'orthographe.`;
  if (m.includes("no such column")) return `La colonne « ${name} » n'existe pas. Vérifiez son nom avec le panneau « Structure ». Un texte s'écrit entre apostrophes : 'RPG'.`;
  if (m.includes("syntax error")) return "Erreur de syntaxe : vérifiez les virgules entre colonnes, les parenthèses et les apostrophes autour des textes.";
  if (m.includes("foreign key constraint")) return "Clé étrangère refusée : ce jeu pointe vers un utilisateur qui n'existe pas (ou on supprime un utilisateur qui possède encore des jeux).";
  if (m.includes("unique constraint")) return "Cette valeur existe déjà alors qu'elle doit être unique (souvent : un id déjà utilisé).";
  if (m.includes("not null constraint")) return "Une colonne obligatoire (NOT NULL) n'a pas reçu de valeur.";
  if (m.includes("already exists")) return "Cette table existe déjà. Pour repartir de zéro : « Base vide », ou DROP TABLE nom;";
  if (m.includes("incomplete input")) return "Requête incomplète : il manque sans doute une parenthèse fermante ou le point-virgule final.";
  return "Relisez la requête mot à mot, en partant du message d'erreur ci-dessus.";
}

export function runSql(db: Database, sql: string): SqlOutcome {
  try {
    const results = db.exec(sql);
    return { ok: true, results, changes: db.getRowsModified() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message, hint: explainError(message) };
  }
}

// ------------------------------------------------------------------ Inspection

export type TableInfo = {
  name: string;
  columns: { name: string; type: string; pk: number; notnull: number }[];
  foreignKeys: { from: string; table: string; to: string }[];
  rows: number;
};

const quote = (identifier: string) => `"${identifier.replace(/"/g, '""')}"`;

function rowsOf(result: QueryExecResult[] | undefined): Record<string, unknown>[] {
  const first = result?.[0];
  if (!first) return [];
  return first.values.map((row) => Object.fromEntries(first.columns.map((c, i) => [c, row[i]])));
}

export function inspect(db: Database): TableInfo[] {
  const tables = rowsOf(
    db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"),
  ).map((r) => String(r.name));
  return tables.map((name) => ({
    name,
    columns: rowsOf(db.exec(`PRAGMA table_info(${quote(name)})`)).map((c) => ({
      name: String(c.name),
      type: String(c.type || ""),
      pk: Number(c.pk),
      notnull: Number(c.notnull),
    })),
    foreignKeys: rowsOf(db.exec(`PRAGMA foreign_key_list(${quote(name)})`)).map((f) => ({
      from: String(f.from),
      table: String(f.table),
      to: String(f.to ?? "id"),
    })),
    rows: Number(db.exec(`SELECT COUNT(*) FROM ${quote(name)}`)[0]?.values[0]?.[0] ?? 0),
  }));
}

/** Statistiques de l'exercice S2 : utilisateurs, jeux, et jeux reliés à un utilisateur inexistant. */
export function libraryStats(db: Database): { utilisateurs: number; jeux: number; orphelins: number } | string {
  const tables = inspect(db);
  const users = tables.find((t) => t.name.toLowerCase() === "utilisateurs");
  const games = tables.find((t) => t.name.toLowerCase() === "jeux");
  if (!users || !games) return "Il faut les tables « utilisateurs » et « jeux » (exercice S1).";
  const link = games.foreignKeys.find((f) => f.table.toLowerCase() === "utilisateurs");
  const linkColumn = link?.from ?? games.columns.find((c) => c.name.toLowerCase().includes("utilisateur"))?.name;
  if (!linkColumn) return "La table « jeux » n'a pas de colonne qui la relie aux utilisateurs.";
  const userKey = link?.to && link.to !== "null" ? link.to : (users.columns.find((c) => c.pk)?.name ?? "id");
  const orphans = db.exec(
    `SELECT COUNT(*) FROM ${quote(games.name)} WHERE ${quote(linkColumn)} IS NULL OR ${quote(linkColumn)} NOT IN (SELECT ${quote(userKey)} FROM ${quote(users.name)})`,
  );
  return { utilisateurs: users.rows, jeux: games.rows, orphelins: Number(orphans[0]?.values[0]?.[0] ?? 0) };
}

export function schemaPayload(db: Database) {
  return Object.fromEntries(inspect(db).map((t) => [t.name, { columns: t.columns, foreignKeys: t.foreignKeys }]));
}

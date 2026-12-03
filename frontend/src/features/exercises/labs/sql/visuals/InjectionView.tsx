import { useMemo, useState, type ReactNode } from "react";
import { cn } from "../../../../../lib/utils";
import { VisualFrame, rows, useSeedDb } from "./shared";

const PRESETS: { value: string; label: string }[] = [
  { value: "zelda", label: "zelda" },
  { value: "'", label: "une apostrophe" },
  { value: "' OR 1=1 --", label: "' OR 1=1 --" },
  { value: "zzz' UNION SELECT id, pseudo FROM utilisateurs --", label: "… UNION SELECT … utilisateurs" },
];

type Outcome = { ok: true; titles: string[] } | { ok: false; error: string };

/**
 * Comme sqlite3 en Python : execute() refuse une chaîne qui contient une seconde instruction
 * (autre chose que des espaces ou des commentaires après le premier « ; » hors texte).
 */
function hasSecondStatement(sql: string): boolean {
  let inText = false;
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    if (char === "'") inText = !inText;
    if (!inText && char === "-" && sql[i + 1] === "-") return false;
    if (!inText && char === ";") {
      const rest = sql
        .slice(i + 1)
        .replace(/--[^\n]*/g, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .trim();
      return rest.length > 0;
    }
  }
  return false;
}

/**
 * Même recherche, deux façons d'écrire la requête. Les deux s'exécutent vraiment, sur une copie
 * jetable de la base d'exemple : les résultats affichés sont ceux de SQLite.
 */
export function InjectionView() {
  const { db, error } = useSeedDb();
  const [search, setSearch] = useState("zelda");

  const before = "SELECT id, titre FROM jeux WHERE titre LIKE '%";
  const after = "%'";
  const concatenated = `${before}${search}${after}`;

  const results = useMemo(() => {
    if (!db) return null;
    const run = (sql: string, params: string[] = []): Outcome => {
      if (hasSecondStatement(sql)) {
        return { ok: false, error: "sqlite3.ProgrammingError: You can only execute one statement at a time." };
      }
      try {
        return { ok: true, titles: rows(db, sql, params).map((r) => String(r.titre)) };
      } catch (err) {
        return { ok: false, error: err instanceof Error ? err.message : String(err) };
      }
    };
    const gameTitles = new Set(rows(db, "SELECT titre FROM jeux").map((r) => String(r.titre)));
    return {
      gameTitles,
      unsafe: run(concatenated),
      safe: run("SELECT id, titre FROM jeux WHERE titre LIKE ?", [`%${search}%`]),
    };
  }, [db, concatenated, search]);

  const verdict = (() => {
    if (!results) return "";
    const { unsafe, safe } = results;
    if (!unsafe.ok && unsafe.error.includes("one statement"))
      return "Python bloque les instructions enchaînées avec « ; ». Cette protection ne vaut que pour ce cas : OR et UNION passent quand même dans la version concaténée.";
    const safeNote = safe.ok
      ? ` La version paramétrée, elle, cherche ce texte tel quel : ${safe.titles.length} ligne${safe.titles.length > 1 ? "s" : ""}.`
      : "";
    if (!unsafe.ok)
      return `La version concaténée plante : la saisie a cassé la syntaxe SQL (souvent une apostrophe qui ferme le texte trop tôt). Si une saisie peut casser la requête, elle peut aussi la détourner.${safeNote}`;
    if (!safe.ok) return "";
    const leaked = unsafe.titles.filter((title) => !results.gameTitles.has(title));
    if (leaked.length > 0)
      return `La version concaténée affiche ${leaked.join(", ")} : ce ne sont pas des jeux mais les pseudos de la table utilisateurs. UNION a ajouté une seconde requête écrite par le visiteur.${safeNote}`;
    const same =
      unsafe.titles.length === safe.titles.length && unsafe.titles.every((title, i) => title === safe.titles[i]);
    if (same)
      return "Les deux versions renvoient la même chose : cette saisie est inoffensive. Essayez une des saisies piégées.";
    return `Même saisie, deux résultats : ${unsafe.titles.length} ligne(s) avec la concaténation, ${safe.titles.length} avec le paramètre. Dans la première, la saisie a été lue comme du SQL et a réécrit la condition WHERE.${safeNote}`;
  })();

  return (
    <VisualFrame
      title="Concaténer ou paramétrer : voir la différence"
      lead={
        <>
          Tapez une recherche comme le ferait un visiteur de GameShelf. La même saisie part dans deux versions de la
          route : l'une colle le texte dans la requête, l'autre le passe en paramètre (
          <code className="font-mono text-[13px]">?</code>). Les deux s'exécutent pour de vrai, sur une copie jetable.
        </>
      }
      error={error}
      loading={!results && !error}
    >
      <label className="flex flex-col gap-1">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-faint">Recherche saisie</span>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          spellCheck={false}
          maxLength={120}
          className="h-10 max-w-xl rounded-[3px] border border-line bg-card px-3 font-mono text-[13.5px] focus-visible:border-info"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-2" aria-label="Saisies d'exemple">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => setSearch(preset.value)}
            aria-pressed={search === preset.value}
            className={cn(
              "rounded-[3px] border px-2 py-1 font-mono text-[11.5px] transition-colors",
              search === preset.value ? "border-signal text-signal" : "border-line text-muted hover:text-fg",
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {results && (
        <>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <Side
              tone="danger"
              title="Concaténation"
              code={'sql = f"SELECT id, titre FROM jeux WHERE titre LIKE \'%{recherche}%\'"\nrows = db.execute(sql).fetchall()'}
              received={
                <>
                  {before}
                  <mark className="bg-danger/15 px-0.5 text-danger">{search}</mark>
                  {after}
                </>
              }
              outcome={results.unsafe}
            />
            <Side
              tone="accent"
              title="Requête paramétrée"
              code={'rows = db.execute(\n    "SELECT id, titre FROM jeux WHERE titre LIKE ?",\n    (f"%{recherche}%",),\n).fetchall()'}
              received={
                <>
                  SELECT id, titre FROM jeux WHERE titre LIKE <span className="text-accent">?</span>
                  <span className="mt-1 block text-muted">
                    valeur liée : <mark className="bg-accent/15 px-0.5 text-accent">'%{search}%'</mark>
                  </span>
                </>
              }
              outcome={results.safe}
            />
          </div>
          <p aria-live="polite" className="mt-6 max-w-3xl border-l-2 border-signal pl-4 text-[14.5px] leading-relaxed">
            {verdict}
          </p>
        </>
      )}
    </VisualFrame>
  );
}

function Side({
  tone,
  title,
  code,
  received,
  outcome,
}: {
  tone: "danger" | "accent";
  title: string;
  code: string;
  received: ReactNode;
  outcome: Outcome;
}) {
  return (
    <div className="min-w-0">
      <p className={cn("text-[15px] font-medium", tone === "danger" ? "text-danger" : "text-accent")}>{title}</p>
      <pre className="mt-2 whitespace-pre-wrap break-words bg-surface/60 p-3 font-mono text-[12px] leading-relaxed text-muted">{code}</pre>
      <p className="label-xs mt-4">Ce que SQLite reçoit</p>
      <p className="mt-1 break-all font-mono text-[12.5px] leading-relaxed">{received}</p>
      <p className="label-xs mt-4">
        Résultat{outcome.ok ? ` · ${outcome.titles.length} ligne${outcome.titles.length > 1 ? "s" : ""}` : ""}
      </p>
      {outcome.ok ? (
        <ul className="mt-1 max-h-[232px] overflow-y-auto border-t border-fg/70 text-[13px]">
          {outcome.titles.length === 0 && <li className="py-1.5 text-faint">aucune ligne</li>}
          {outcome.titles.map((title, i) => (
            <li key={i} className="truncate border-b border-line-soft py-1">
              {title}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 font-mono text-[12px] text-danger">{outcome.error}</p>
      )}
    </div>
  );
}

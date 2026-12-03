import type { QueryExecResult } from "sql.js";
import type { SqlOutcome } from "../../../../lib/sqlite";

const MAX_DISPLAYED_ROWS = 200;

export function ResultTable({ result }: { result: QueryExecResult }) {
  const hidden = result.values.length - MAX_DISPLAYED_ROWS;
  return (
    <div className="overflow-x-auto border border-line">
      <table className="w-full border-collapse font-mono text-[12.5px]">
        <thead>
          <tr className="bg-surface">
            {result.columns.map((column, i) => (
              <th key={`${column}-${i}`} className="whitespace-nowrap border-b border-line px-3 py-1.5 text-left font-medium text-muted">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.values.slice(0, MAX_DISPLAYED_ROWS).map((row, r) => (
            <tr key={r} className="border-b border-line-soft last:border-0">
              {row.map((value, c) => (
                <td key={c} className="whitespace-nowrap px-3 py-1.5">
                  {value === null ? <span className="italic text-faint">NULL</span> : String(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="num border-t border-line-soft bg-surface px-3 py-1 font-mono text-[11px] text-faint">
        {result.values.length} ligne{result.values.length > 1 ? "s" : ""}
        {hidden > 0 && ` · ${hidden} non affichées`}
      </p>
    </div>
  );
}

/** Affiche le résultat d'une exécution : tables, nombre de lignes modifiées ou erreur expliquée. */
export function OutcomeView({ outcome }: { outcome: SqlOutcome | null }) {
  if (!outcome) return null;
  if (!outcome.ok) {
    return (
      <div role="alert" className="border-l-2 border-danger bg-danger/5 px-4 py-3">
        <p className="font-mono text-[12.5px] text-danger">{outcome.error}</p>
        <p className="mt-1.5 text-[13.5px] text-fg/85">{outcome.hint}</p>
      </div>
    );
  }
  if (outcome.results.length === 0) {
    return (
      <p className="border-l-2 border-accent bg-accent/5 px-4 py-2.5 text-[13.5px]">
        Instruction exécutée
        {outcome.changes > 0 ? ` — ${outcome.changes} ligne${outcome.changes > 1 ? "s" : ""} modifiée${outcome.changes > 1 ? "s" : ""}.` : "."}
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {outcome.results.map((result, i) => (
        <ResultTable key={i} result={result} />
      ))}
    </div>
  );
}

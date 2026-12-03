import type { Database } from "sql.js";
import { useEffect, useState, type ReactNode } from "react";
import { createSeedDb } from "../../../../../lib/sqlite";
import { cn } from "../../../../../lib/utils";

/** Copie privée de la bibliothèque d'exemple, propre à un schéma (rien n'est sauvegardé). */
export function useSeedDb() {
  const [db, setDb] = useState<Database | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let opened: Database | null = null;
    createSeedDb()
      .then((database) => {
        opened = database;
        if (alive) setDb(database);
        else database.close();
      })
      .catch(() => alive && setError("Impossible de charger SQLite dans ce navigateur."));
    return () => {
      alive = false;
      opened?.close();
    };
  }, []);

  return { db, error };
}

/** Lignes d'un SELECT sous forme d'objets { colonne: valeur }. */
export function rows(db: Database, sql: string, params: (string | number)[] = []) {
  const statement = db.prepare(sql);
  try {
    statement.bind(params);
    const out: Record<string, string | number | null>[] = [];
    while (statement.step()) out.push(statement.getAsObject() as Record<string, string | number | null>);
    return out;
  } finally {
    statement.free();
  }
}

/** Cadre commun des schémas : même langage visuel que le trajet de requête du module 3. */
export function VisualFrame({
  title,
  lead,
  children,
  error,
  loading,
}: {
  title: string;
  lead: ReactNode;
  children: ReactNode;
  error?: string | null;
  loading?: boolean;
}) {
  return (
    <section aria-label={title} className="max-w-5xl">
      <p className="label-xs">Voir avant d'écrire</p>
      <h2 className="serif mt-1 text-[26px] leading-tight">{title}</h2>
      <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-muted">{lead}</p>
      <div className="grid-bg corners relative mt-5 border border-line bg-card/50 p-4 sm:p-6">
        {error ? (
          <p className="text-[14px] text-danger">{error}</p>
        ) : loading ? (
          <p className="font-mono text-[12px] text-faint">Chargement de SQLite…</p>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1", className)}>
      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-faint">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-9 rounded-[3px] border border-line bg-card px-2 font-mono text-[12.5px] text-fg focus-visible:border-info"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

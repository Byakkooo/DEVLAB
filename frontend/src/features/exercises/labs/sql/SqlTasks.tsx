import { AnimatePresence, motion } from "framer-motion";
import { Check, Play } from "lucide-react";
import { useState } from "react";
import { InkMark } from "../../../../components/InkMark";
import { Button } from "../../../../components/ui";
import { useToast } from "../../../../context/Toast";
import { api } from "../../../../lib/api";
import { createSeedDb, runSql, type SqlOutcome } from "../../../../lib/sqlite";
import type { ChecklistItem, SqlLabConfig } from "../../../../lib/types";
import { cn } from "../../../../lib/utils";
import { OutcomeView } from "./ResultTable";

type Verdict = { passed: boolean; detail: string };
type CheckResponse = { results: { passed: boolean; detail: string }[]; validatedItems: string[] };

const storageKey = (slug: string, key: string) => `devlab.sqltask.${slug}.${key}`;

/**
 * Tâches corrigées automatiquement. Chaque essai part d'une copie neuve de la bibliothèque d'exemple :
 * vos expériences précédentes ne faussent jamais la correction.
 */
export function SqlTasks({
  slug,
  config,
  checklist,
  onValidated,
}: {
  slug: string;
  config: SqlLabConfig;
  checklist: ChecklistItem[];
  onValidated: () => void;
}) {
  const mutation = config.mode === "mutations";
  return (
    <section aria-labelledby="sql-tasks">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 border-b border-fg pb-3">
        <h2 id="sql-tasks" className="label-xs text-fg">
          {mutation ? "Modifications à réaliser" : "Requêtes à écrire"} — corrigées sur la bibliothèque d'exemple
        </h2>
        <p className="text-[12px] text-faint">Chaque essai repart d'une copie neuve de la base d'exemple.</p>
      </div>
      <ol>
        {config.tasks.map((task) => (
          <TaskRow
            key={task.key}
            slug={slug}
            taskKey={task.key}
            label={task.label}
            mutation={mutation}
            done={checklist.some((item) => item.auto === task.key && item.checked)}
            onValidated={onValidated}
          />
        ))}
      </ol>
    </section>
  );
}

function TaskRow({
  slug,
  taskKey,
  label,
  mutation,
  done,
  onValidated,
}: {
  slug: string;
  taskKey: string;
  label: string;
  mutation: boolean;
  done: boolean;
  onValidated: () => void;
}) {
  const notify = useToast();
  const [sql, setSql] = useState(() => localStorage.getItem(storageKey(slug, taskKey)) ?? "");
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (value: string) => {
    setSql(value);
    setVerdict(null);
    localStorage.setItem(storageKey(slug, taskKey), value);
  };

  /** Exécute sur une copie neuve ; pour une modification, renvoie la table jeux qui en résulte. */
  const execute = async (): Promise<SqlOutcome> => {
    const db = await createSeedDb();
    try {
      const first = runSql(db, sql);
      if (!first.ok || !mutation) return first;
      const table = runSql(db, "SELECT * FROM jeux ORDER BY id");
      return table.ok ? { ...table, changes: first.changes } : table;
    } finally {
      db.close();
    }
  };

  const tryIt = async () => {
    setBusy(true);
    setOutcome(await execute());
    setBusy(false);
  };

  const check = async () => {
    setBusy(true);
    setVerdict(null);
    try {
      const result = await execute();
      setOutcome(result);
      if (!result.ok) return;
      const last = result.results.at(-1);
      if (!last) {
        setVerdict({ passed: false, detail: "Aucun résultat : écrivez une requête SELECT." });
        return;
      }
      const response = await api.post<CheckResponse>(`/api/exercises/${slug}/lab`, {
        kind: mutation ? "mutation" : "query",
        key: taskKey,
        columns: last.columns,
        rows: last.values,
        sql,
      });
      const first = response.results[0];
      setVerdict({ passed: first.passed, detail: first.detail });
      if (first.passed && response.validatedItems.length) {
        notify("success", "Étape validée", label);
        onValidated();
      }
    } catch (err) {
      notify("error", "Correction impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="grid gap-4 border-b border-line-soft py-6 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="flex items-start gap-2 text-[15px]">
          <span
            className={cn(
              "mt-1 grid size-4 shrink-0 place-items-center rounded-[2px] border",
              done ? "border-accent bg-accent text-on-accent" : "border-line",
            )}
            aria-label={done ? "Validée" : "À faire"}
          >
            {done && <Check className="size-3" strokeWidth={3} />}
          </span>
          {label}
        </p>
        <textarea
          value={sql}
          onChange={(e) => update(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              void check();
            }
          }}
          placeholder={mutation ? "UPDATE … / DELETE …" : "SELECT …"}
          spellCheck={false}
          rows={3}
          aria-label={`Requête pour : ${label}`}
          className="input mt-3 min-h-20 resize-y font-mono text-[13px] leading-relaxed"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Button size="sm" icon={Play} onClick={tryIt} disabled={busy || !sql.trim()}>
            Essayer
          </Button>
          <Button size="sm" variant="primary" icon={Check} onClick={check} loading={busy} disabled={!sql.trim()}>
            Vérifier
          </Button>
          <span className="text-[11px] text-faint">Ctrl + Entrée pour vérifier</span>
        </div>
        <AnimatePresence mode="wait">
          {verdict && (
            <motion.div
              key={verdict.detail}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-3 flex items-start gap-2.5"
              aria-live="polite"
            >
              <InkMark kind={verdict.passed ? "check" : "retry"} />
              <p className="text-[14px] leading-relaxed">{verdict.detail}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="min-w-0">
        {outcome ? (
          <>
            {mutation && outcome.ok && (
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-faint">
                Table jeux après votre instruction · {outcome.changes} ligne{outcome.changes > 1 ? "s" : ""} touchée
                {outcome.changes > 1 ? "s" : ""}
              </p>
            )}
            <OutcomeView outcome={outcome} />
          </>
        ) : (
          <p className="serif pt-1 text-[15px] italic text-faint">Le résultat s'affichera ici.</p>
        )}
      </div>
    </li>
  );
}

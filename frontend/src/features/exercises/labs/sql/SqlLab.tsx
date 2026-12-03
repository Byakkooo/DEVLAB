import { AnimatePresence, motion } from "framer-motion";
import { Check, Database as DatabaseIcon, Download, Eraser, KeyRound, Link2, Play, RotateCcw } from "lucide-react";
import type { Database } from "sql.js";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { InkMark } from "../../../../components/InkMark";
import { Button, Skeleton } from "../../../../components/ui";
import { useToast } from "../../../../context/Toast";
import { api } from "../../../../lib/api";
import {
  createEmptyDb,
  createSeedDb,
  downloadDatabase,
  inspect,
  libraryStats,
  openSandbox,
  runSql,
  saveSandbox,
  schemaPayload,
  type SqlOutcome,
  type TableInfo,
} from "../../../../lib/sqlite";
import type { ExerciseDetail } from "../../../../lib/types";
import { OutcomeView } from "./ResultTable";
import { SqlTasks } from "./SqlTasks";

const CodeEditor = lazy(() => import("../../../../components/CodeEditor"));

const STARTER: Record<string, string> = {
  schema: "-- Exercice S1 : créez la table utilisateurs, puis la table jeux.\n",
  data: "-- Exercice S2 : ajoutez votre pseudo, puis vos jeux, avec INSERT INTO.\nSELECT * FROM utilisateurs;\n",
  tasks: "-- Explorez librement la base.\nSELECT * FROM jeux;\n",
  mutations: "-- Repérez d'abord la ligne visée avec un SELECT.\nSELECT * FROM jeux;\n",
};

type CheckResponse = { results: { passed: boolean; detail: string }[]; validatedItems: string[] };

/** Laboratoire SQL : votre base GameShelf personnelle, exécutée et conservée dans ce navigateur. */
export function SqlLab({ exercise, onValidated }: { exercise: ExerciseDetail; onValidated: () => void }) {
  const config = exercise.sqlLab!;
  const notify = useToast();
  const dbRef = useRef<Database | null>(null);
  const [ready, setReady] = useState(false);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [outcome, setOutcome] = useState<SqlOutcome | null>(null);
  const [verdict, setVerdict] = useState<{ passed: boolean; detail: string } | null>(null);
  const [checking, setChecking] = useState(false);
  const editorKey = `devlab.gameshelf.editor.${exercise.slug}`;
  const [sql, setSql] = useState(() => localStorage.getItem(editorKey) ?? STARTER[config.mode]);

  const refresh = useCallback(() => {
    if (dbRef.current) setTables(inspect(dbRef.current));
  }, []);

  useEffect(() => {
    let alive = true;
    void openSandbox().then((db) => {
      if (!alive) return db.close();
      dbRef.current = db;
      setReady(true);
      setTables(inspect(db));
    });
    return () => {
      alive = false;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, []);

  const execute = () => {
    const db = dbRef.current;
    if (!db || !sql.trim()) return;
    const result = runSql(db, sql);
    setOutcome(result);
    setVerdict(null);
    if (result.ok) saveSandbox(db);
    refresh();
  };

  const replaceDb = async (factory: () => Promise<Database>, message: string) => {
    if (!window.confirm(message)) return;
    dbRef.current?.close();
    const db = await factory();
    dbRef.current = db;
    saveSandbox(db);
    setOutcome(null);
    setVerdict(null);
    refresh();
  };

  const verify = async () => {
    const db = dbRef.current;
    if (!db) return;
    setChecking(true);
    try {
      let body: Record<string, unknown>;
      if (config.mode === "schema") {
        body = { kind: "schema", schema: schemaPayload(db) };
      } else {
        const stats = libraryStats(db);
        if (typeof stats === "string") {
          setVerdict({ passed: false, detail: stats });
          return;
        }
        body = { kind: "data", stats };
      }
      const response = await api.post<CheckResponse>(`/api/exercises/${exercise.slug}/lab`, body);
      setVerdict(response.results[0]);
      if (response.results[0].passed && response.validatedItems.length) {
        notify("success", "Étape validée automatiquement");
        onValidated();
      }
    } catch (err) {
      notify("error", "Vérification impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setChecking(false);
    }
  };

  // Ctrl+Entrée exécute, même quand le focus est dans l'éditeur (capturé avant Monaco).
  const onKeyDownCapture = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      execute();
    }
  };

  const empty = tables.length === 0;

  return (
    <div className="space-y-12">
      <section className="corners border border-line bg-card" aria-labelledby="sql-lab-title">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            <h2 id="sql-lab-title" className="text-[14px] font-medium">
              Laboratoire SQL · votre base GameShelf
            </h2>
            <p className="mt-0.5 text-[12px] text-faint">
              SQLite tourne dans votre navigateur ; la base est conservée ici, sur cet ordinateur.
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            <Button size="sm" variant="ghost" icon={RotateCcw} disabled={!ready} onClick={() => replaceDb(createSeedDb, "Remplacer votre base par la bibliothèque d'exemple ?")}>
              Bibliothèque d'exemple
            </Button>
            <Button size="sm" variant="ghost" icon={Eraser} disabled={!ready} onClick={() => replaceDb(createEmptyDb, "Effacer toutes les tables de votre base ?")}>
              Base vide
            </Button>
            <Button size="sm" variant="ghost" icon={Download} disabled={!ready} onClick={() => dbRef.current && downloadDatabase(dbRef.current)}>
              Exporter .sqlite
            </Button>
          </div>
        </header>

        <div className="grid lg:grid-cols-[1fr_260px]">
          <div className="min-w-0 border-b border-line lg:border-b-0 lg:border-r" onKeyDownCapture={onKeyDownCapture}>
            <div className="h-[260px] bg-card">
              <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                <CodeEditor
                  value={sql}
                  language="sql"
                  onChange={(value) => {
                    setSql(value);
                    localStorage.setItem(editorKey, value);
                  }}
                />
              </Suspense>
            </div>
            <div className="flex flex-wrap items-center gap-3 border-t border-line px-4 py-2.5">
              <Button size="sm" variant="primary" icon={Play} onClick={execute} disabled={!ready || !sql.trim()}>
                Exécuter
              </Button>
              <span className="text-[11px] text-faint">Ctrl + Entrée · plusieurs instructions séparées par « ; »</span>
            </div>
            <div className="border-t border-line-soft p-4">
              {outcome ? <OutcomeView outcome={outcome} /> : <p className="serif text-[15px] italic text-faint">Le résultat s'affichera ici.</p>}
            </div>
          </div>

          <aside className="p-4" aria-label="Structure de la base">
            <p className="label-xs mb-3">Structure</p>
            {!ready ? (
              <Skeleton className="h-24" />
            ) : empty ? (
              <p className="text-[13px] leading-relaxed text-muted">
                Base vide. Créez vos tables avec <code className="font-mono text-[12px]">CREATE TABLE</code>, ou chargez la
                bibliothèque d'exemple.
              </p>
            ) : (
              <ul className="space-y-4">
                {tables.map((table) => (
                  <li key={table.name}>
                    <p className="flex items-center gap-1.5 text-[13.5px] font-medium">
                      <DatabaseIcon className="size-3.5 text-muted" aria-hidden />
                      {table.name}
                      <span className="num ml-auto font-mono text-[11px] font-normal text-faint">{table.rows} lignes</span>
                    </p>
                    <ul className="mt-1.5 space-y-0.5 border-l border-line pl-3">
                      {table.columns.map((column) => {
                        const fk = table.foreignKeys.find((f) => f.from === column.name);
                        return (
                          <li key={column.name} className="flex items-center gap-1.5 font-mono text-[12px]">
                            {column.pk ? (
                              <KeyRound className="size-3 text-signal" aria-label="clé primaire" />
                            ) : fk ? (
                              <Link2 className="size-3 text-info" aria-label="clé étrangère" />
                            ) : (
                              <span className="size-3" />
                            )}
                            <span>{column.name}</span>
                            <span className="ml-auto text-[10.5px] text-faint">
                              {fk ? `→ ${fk.table}.${fk.to}` : column.type}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>

        {(config.mode === "schema" || config.mode === "data") && (
          <footer className="flex flex-wrap items-start gap-4 border-t border-line px-5 py-4">
            <Button variant="primary" icon={Check} loading={checking} onClick={verify} disabled={!ready}>
              {config.mode === "schema" ? "Vérifier ma structure" : "Vérifier mes données"}
            </Button>
            <AnimatePresence mode="wait">
              {verdict && (
                <motion.p
                  key={verdict.detail}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex max-w-2xl items-start gap-2.5 text-[14px] leading-relaxed"
                  aria-live="polite"
                >
                  <InkMark kind={verdict.passed ? "check" : "retry"} />
                  {verdict.detail}
                </motion.p>
              )}
            </AnimatePresence>
          </footer>
        )}
      </section>

      {(config.mode === "tasks" || config.mode === "mutations") && (
        <SqlTasks slug={exercise.slug} config={config} checklist={exercise.checklist} onValidated={onValidated} />
      )}
    </div>
  );
}

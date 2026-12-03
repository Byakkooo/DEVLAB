import { AnimatePresence, motion } from "framer-motion";
import { Play, RotateCcw, StepForward } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button, EASE_INK } from "../../../../../components/ui";
import { cn } from "../../../../../lib/utils";
import { Select, VisualFrame, rows, useSeedDb } from "./shared";

/*
 * Ordre LOGIQUE d'exécution d'un SELECT : FROM → WHERE → ORDER BY → LIMIT → SELECT.
 * Chaque étape est calculée par SQLite (vraies requêtes sur la base d'exemple), le schéma ne fait
 * que montrer l'état des lignes entre deux étapes.
 */

type Column = "titre" | "genre" | "plateforme" | "annee" | "statut" | "note";
type Row = { id: number } & Record<Column, string | number>;

const WHERES = {
  none: { label: "aucun filtre", sql: "", column: null },
  rpg: { label: "genre = 'RPG'", sql: "genre = 'RPG'", column: "genre" },
  switch: { label: "plateforme = 'Switch'", sql: "plateforme = 'Switch'", column: "plateforme" },
  top: { label: "note >= 95", sql: "note >= 95", column: "note" },
  recent: { label: "annee > 2015", sql: "annee > 2015", column: "annee" },
  done: { label: "statut = 'Terminé'", sql: "statut = 'Terminé'", column: "statut" },
} as const;

const ORDERS = {
  none: { label: "aucun tri", sql: "", column: null, words: "" },
  note_desc: { label: "note DESC", sql: "note DESC", column: "note", words: "de la meilleure note à la moins bonne" },
  note_asc: { label: "note ASC", sql: "note ASC", column: "note", words: "de la moins bonne note à la meilleure" },
  annee_asc: { label: "annee ASC", sql: "annee ASC", column: "annee", words: "du plus ancien au plus récent" },
  titre: { label: "titre ASC", sql: "titre ASC", column: "titre", words: "par ordre alphabétique du titre" },
} as const;

const LIMITS = { none: null, "3": 3, "5": 5 } as const;
const SELECTS = { all: "*", short: "titre, note" } as const;

type WhereKey = keyof typeof WHERES;
type OrderKey = keyof typeof ORDERS;
type LimitKey = keyof typeof LIMITS;
type SelectKey = keyof typeof SELECTS;

const STEPS = ["FROM", "WHERE", "ORDER BY", "LIMIT", "SELECT"] as const;
const COLUMNS: { key: Column; label: string; width: string }[] = [
  { key: "titre", label: "titre", width: "min-w-0 flex-1" },
  { key: "genre", label: "genre", width: "w-[6.5rem]" },
  { key: "plateforme", label: "plateforme", width: "w-[5.5rem]" },
  { key: "annee", label: "annee", width: "w-[3.5rem]" },
  { key: "statut", label: "statut", width: "w-[5rem]" },
  { key: "note", label: "note", width: "w-[3rem] text-right" },
];

type Mark = "in" | "out" | "cut";

export function QueryPipeline() {
  const { db, error } = useSeedDb();
  const [where, setWhere] = useState<WhereKey>("rpg");
  const [order, setOrder] = useState<OrderKey>("note_desc");
  const [limit, setLimit] = useState<LimitKey>("3");
  const [select, setSelect] = useState<SelectKey>("short");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  const data = useMemo(() => {
    if (!db) return null;
    const all = rows(db, "SELECT id, titre, genre, plateforme, annee, statut, note FROM jeux ORDER BY id") as Row[];
    const whereSql = WHERES[where].sql ? ` WHERE ${WHERES[where].sql}` : "";
    const orderSql = ` ORDER BY ${ORDERS[order].sql || "id"}`;
    const ordered = rows(db, `SELECT id FROM jeux${whereSql}${orderSql}`).map((r) => Number(r.id));
    const byId = new Map(all.map((row) => [row.id, row]));
    return { all, kept: new Set(ordered), ordered: ordered.map((id) => byId.get(id)!) };
  }, [db, where, order]);

  useEffect(() => {
    if (!playing) return;
    if (step >= STEPS.length - 1) return setPlaying(false);
    const timer = window.setTimeout(() => setStep((s) => s + 1), 1300);
    return () => window.clearTimeout(timer);
  }, [playing, step]);

  const limitValue = LIMITS[limit];
  const shortSelect = select === "short";

  let list: { row: Row; mark: Mark }[] = [];
  if (data) {
    if (step === 0) list = data.all.map((row) => ({ row, mark: "in" }));
    else if (step === 1) list = data.all.map((row) => ({ row, mark: data.kept.has(row.id) ? "in" : "out" }));
    else if (step === 2) list = data.ordered.map((row) => ({ row, mark: "in" }));
    else if (step === 3)
      list = data.ordered.map((row, i) => ({ row, mark: limitValue !== null && i >= limitValue ? "cut" : "in" }));
    else list = data.ordered.slice(0, limitValue ?? undefined).map((row) => ({ row, mark: "in" }));
  }

  const focusColumn: Column | null =
    step === 1 ? WHERES[where].column : step === 2 ? ORDERS[order].column : null;
  const relevant = new Set<Column>(["titre", "note"]);
  if (WHERES[where].column) relevant.add(WHERES[where].column);
  if (ORDERS[order].column) relevant.add(ORDERS[order].column);

  const total = data?.all.length ?? 0;
  const keptCount = data?.ordered.length ?? 0;
  const finalCount = Math.min(keptCount, limitValue ?? keptCount);
  const explanation = (() => {
    switch (step) {
      case 0:
        return `FROM jeux : SQLite part de toute la table, soit ${total} lignes.`;
      case 1:
        return WHERES[where].sql
          ? `WHERE ${WHERES[where].sql} : ${keptCount} ligne${keptCount > 1 ? "s" : ""} sur ${total} remplissent la condition. Les lignes barrées sont écartées.`
          : `Pas de WHERE : les ${total} lignes passent.`;
      case 2:
        return ORDERS[order].sql
          ? `ORDER BY ${ORDERS[order].sql} : les ${keptCount} lignes restantes sont rangées ${ORDERS[order].words}.`
          : "Pas d'ORDER BY : SQLite rend les lignes dans l'ordre qui l'arrange (ici l'ordre d'insertion). Cet ordre n'est jamais garanti.";
      case 3:
        if (limitValue === null) return "Pas de LIMIT : toutes les lignes triées sont gardées.";
        return keptCount <= limitValue
          ? `LIMIT ${limitValue} : il n'y a que ${keptCount} ligne${keptCount > 1 ? "s" : ""}, rien n'est coupé.`
          : `LIMIT ${limitValue} : on garde les ${limitValue} premières lignes et on coupe le reste.`;
      default:
        return shortSelect
          ? `SELECT titre, note : seules ces deux colonnes sont renvoyées. Résultat : ${finalCount} ligne${finalCount > 1 ? "s" : ""}.`
          : `SELECT * : toutes les colonnes sont renvoyées. Résultat : ${finalCount} ligne${finalCount > 1 ? "s" : ""}.`;
    }
  })();

  const clauses: { step: number; text: string }[] = [
    { step: 4, text: `SELECT ${SELECTS[select]}` },
    { step: 0, text: "FROM jeux" },
    ...(WHERES[where].sql ? [{ step: 1, text: `WHERE ${WHERES[where].sql}` }] : []),
    ...(ORDERS[order].sql ? [{ step: 2, text: `ORDER BY ${ORDERS[order].sql}` }] : []),
    ...(limitValue !== null ? [{ step: 3, text: `LIMIT ${limitValue}` }] : []),
  ];

  const firstCut = list.findIndex((item) => item.mark === "cut");

  return (
    <VisualFrame
      title="Voir une requête s'exécuter"
      lead={
        <>
          On écrit <code className="font-mono text-[13px]">SELECT</code> en premier, mais SQLite l'applique en dernier.
          Composez une requête, puis avancez étape par étape : chaque étape est calculée par SQLite sur la bibliothèque
          d'exemple.
        </>
      }
      error={error}
      loading={!data && !error}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Select
          label="SELECT"
          value={select}
          onChange={setSelect}
          options={[
            { value: "short", label: "titre, note" },
            { value: "all", label: "* (tout)" },
          ]}
        />
        <Select
          label="WHERE"
          value={where}
          onChange={setWhere}
          options={Object.entries(WHERES).map(([value, w]) => ({ value: value as WhereKey, label: w.label }))}
        />
        <Select
          label="ORDER BY"
          value={order}
          onChange={setOrder}
          options={Object.entries(ORDERS).map(([value, o]) => ({ value: value as OrderKey, label: o.label }))}
        />
        <Select
          label="LIMIT"
          value={limit}
          onChange={setLimit}
          options={[
            { value: "none", label: "aucune limite" },
            { value: "3", label: "3" },
            { value: "5", label: "5" },
          ]}
        />
      </div>

      <p className="mt-5 font-mono text-[13px] leading-relaxed" aria-label="Requête composée">
        {clauses.map((clause, i) => (
          <span key={clause.text}>
            <span
              className={cn(
                "rounded-[2px] px-0.5 transition-colors duration-300",
                clause.step === step ? "bg-signal/15 text-signal" : "text-fg",
              )}
            >
              {clause.text}
            </span>
            {i < clauses.length - 1 ? " " : ";"}
          </span>
        ))}
      </p>

      <ol className="mt-4 flex flex-wrap items-center gap-x-1 gap-y-2 font-mono text-[11.5px]" aria-label="Ordre d'exécution">
        {STEPS.map((name, i) => (
          <li key={name} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStep(i);
              }}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "rounded-[3px] border px-2 py-1 transition-colors",
                i === step
                  ? "border-signal text-signal"
                  : i < step
                    ? "border-line text-muted"
                    : "border-transparent text-faint hover:text-fg",
              )}
            >
              <span className="text-faint">{i + 1}</span> {name}
            </button>
            {i < STEPS.length - 1 && <span className="text-faint" aria-hidden>→</span>}
          </li>
        ))}
      </ol>

      <p aria-live="polite" className="mt-3 min-h-[3em] max-w-3xl text-[14.5px] leading-relaxed">
        {explanation}
      </p>

      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          variant="primary"
          size="sm"
          icon={StepForward}
          onClick={() => {
            setPlaying(false);
            setStep((s) => Math.min(s + 1, STEPS.length - 1));
          }}
          disabled={step === STEPS.length - 1}
        >
          Étape suivante
        </Button>
        <Button
          size="sm"
          icon={Play}
          onClick={() => {
            setStep(0);
            setPlaying(true);
          }}
          disabled={playing}
        >
          Tout dérouler
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon={RotateCcw}
          onClick={() => {
            setPlaying(false);
            setStep(0);
          }}
        >
          Recommencer
        </Button>
      </div>

      <div className="mt-5 border-t border-fg/70 text-[13px]" role="table" aria-label="Lignes à cette étape">
        <div role="row" className="flex items-center gap-3 border-b border-line py-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">
          <span className="w-9 shrink-0" role="columnheader">
            {step >= 2 ? "rang" : "id"}
          </span>
          {COLUMNS.map((column) => (
            <span
              key={column.key}
              role="columnheader"
              className={cn(
                "shrink-0 truncate transition-opacity duration-300",
                column.width,
                !relevant.has(column.key) && "hidden sm:block",
                column.key === focusColumn && "text-signal",
                step === 4 && shortSelect && !["titre", "note"].includes(column.key) && "opacity-25",
              )}
            >
              {column.label}
            </span>
          ))}
        </div>
        <AnimatePresence initial={false}>
          {list.flatMap(({ row, mark }, i) => [
            ...(i === firstCut
              ? [
                  <motion.div
                    key="limit-cut"
                    layout="position"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    className="flex items-center gap-2 py-1 font-mono text-[11px] text-signal"
                  >
                    <span className="h-0.5 flex-1 bg-signal" aria-hidden />
                    LIMIT {limitValue} : on s'arrête ici
                  </motion.div>,
                ]
              : []),
            <motion.div
              key={row.id}
              layout="position"
              role="row"
              initial={{ opacity: 0 }}
              animate={{ opacity: mark === "in" ? 1 : 0.32 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, ease: EASE_INK }}
              className="flex items-center gap-3 border-b border-line-soft py-1.5"
            >
              <span className="num w-9 shrink-0 font-mono text-[11px] text-faint" role="cell">
                {step >= 2 ? i + 1 : row.id}
              </span>
              {COLUMNS.map((column) => (
                <span
                  key={column.key}
                  role="cell"
                  className={cn(
                    "shrink-0 truncate transition-opacity duration-300",
                    column.width,
                    !relevant.has(column.key) && "hidden sm:block",
                    column.key === "titre" ? "text-fg" : "font-mono text-[12px] text-muted",
                    column.key === focusColumn && mark === "in" && "font-medium text-signal",
                    mark === "out" && "line-through",
                    step === 4 && shortSelect && !["titre", "note"].includes(column.key) && "opacity-25",
                  )}
                >
                  {row[column.key]}
                </span>
              ))}
            </motion.div>,
          ])}
        </AnimatePresence>
      </div>
    </VisualFrame>
  );
}

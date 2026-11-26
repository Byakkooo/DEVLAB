import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, Circle, Wrench } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "../../components/ui";
import type { LoopStage } from "../../lib/types";
import { cn } from "../../lib/utils";

const SIZE = 300;
const RADIUS = 112;
const CENTER = SIZE / 2;
// Couleurs : moitié « Dev » (bleu), moitié « Ops » (vert), sécurité transverse (violet).
const DEV = new Set(["plan", "code", "build", "test"]);

/** Boucle DevSecOps interactive : chaque étape est cliquable et alimentée par la checklist réelle. */
export function DevSecOpsLoop({ stages }: { stages: LoopStage[] }) {
  const [selected, setSelected] = useState(stages[1]?.key ?? "plan");
  const stage = stages.find((s) => s.key === selected) ?? stages[0];
  const angle = (i: number) => (i / stages.length) * 2 * Math.PI - Math.PI / 2;

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <div className="relative mx-auto" style={{ width: SIZE, height: SIZE }}>
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0" aria-hidden>
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="#253247" strokeWidth="1.5" strokeDasharray="3 6" />
          <motion.circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            stroke="url(#loopGradient)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            style={{ rotate: -90, transformOrigin: "50% 50%" }}
          />
          <defs>
            <linearGradient id="loopGradient" x1="0" x2="1">
              <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#00E5A0" stopOpacity="0.7" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="label-xs">Boucle</p>
            <p className="font-mono text-lg font-semibold">
              Dev<span className="text-violet">Sec</span>Ops
            </p>
          </div>
        </div>

        {stages.map((s, i) => {
          const x = CENTER + RADIUS * Math.cos(angle(i));
          const y = CENTER + RADIUS * Math.sin(angle(i));
          const active = s.key === selected;
          const total = s.done.length + s.remaining.length;
          return (
            <motion.button
              key={s.key}
              onClick={() => setSelected(s.key)}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: active ? 1.08 : 1 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 400, damping: 28 }}
              whileHover={{ scale: 1.1 }}
              className={cn(
                "absolute flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-lg border px-2 font-mono text-[11px] font-semibold transition-colors",
                active
                  ? DEV.has(s.key)
                    ? "border-info bg-info/15 text-info"
                    : "border-accent bg-accent/15 text-accent"
                  : "border-line bg-card text-muted hover:text-fg",
              )}
              style={{ left: x, top: y }}
              aria-pressed={active}
            >
              {s.label}
              {total > 0 && (
                <span className="num text-[9px] font-normal opacity-70">
                  {s.done.length}/{total}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {stage && (
          <motion.div
            key={stage.key}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.2 }}
            className="min-w-0"
          >
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-lg font-semibold">{stage.label}</h3>
              <Badge tone={DEV.has(stage.key) ? "info" : "accent"}>{DEV.has(stage.key) ? "Dev" : "Ops"}</Badge>
            </div>
            <p className="mt-1 text-sm text-fg/90">{stage.definition}</p>
            <p className="mt-1 text-sm text-muted">
              <span className="text-faint">Objectif :</span> {stage.goal}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {stage.tools.map((tool) => (
                <Badge key={tool}>
                  <Wrench className="size-3" />
                  {tool}
                </Badge>
              ))}
            </div>
            <p className="mt-3 rounded-lg border border-line-soft bg-surface px-3 py-2 text-xs text-muted">
              <span className="text-violet">Dans votre projet :</span> {stage.project}
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TaskList title="Tâches réalisées" items={stage.done} done />
              <TaskList title="Tâches restantes" items={stage.remaining} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TaskList({ title, items, done }: { title: string; items: LoopStage["done"]; done?: boolean }) {
  return (
    <div>
      <p className="label-xs mb-2">
        {title} <span className="num">({items.length})</span>
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-faint">
          {done ? "Rien de validé pour l'instant." : "Aucune tâche de checklist liée à cette étape."}
        </p>
      ) : (
        <ul className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={`${item.exercise}-${item.label}`}>
              <Link to={`/exercises/${item.exercise}`} className="group flex items-start gap-2 text-xs">
                {done ? (
                  <CircleCheck className="mt-px size-3.5 shrink-0 text-accent" />
                ) : (
                  <Circle className="mt-px size-3.5 shrink-0 text-faint" />
                )}
                <span className={cn("text-muted group-hover:text-fg", done && "line-through decoration-faint/50")}>
                  <span className="font-mono text-faint">Ex{item.number}</span> {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

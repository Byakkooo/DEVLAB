import { AnimatePresence, motion } from "framer-motion";
import { Bot, Check, FlaskConical, User } from "lucide-react";
import { InkMark } from "../../../components/InkMark";
import { useState } from "react";
import { Badge, Card, CardHeader } from "../../../components/ui";
import { useToast } from "../../../context/Toast";
import { api } from "../../../lib/api";
import type { ChecklistItem, ExerciseDetail, Progress } from "../../../lib/types";
import { cn, STAGE_LABELS } from "../../../lib/utils";

export function ValidationTab({ exercise, onChange }: { exercise: ExerciseDetail; onChange: () => void }) {
  const notify = useToast();
  const [items, setItems] = useState(exercise.checklist);
  const [celebrate, setCelebrate] = useState(false);

  const toggle = async (item: ChecklistItem) => {
    const checked = !item.checked;
    setItems((all) => all.map((i) => (i.key === item.key ? { ...i, checked, source: "manual" } : i)));
    try {
      const result = await api.put<{ progress: Progress }>(
        `/api/exercises/${exercise.slug}/checklist/${item.key}`,
        { checked },
      );
      if (result.progress.status === "done" && exercise.progress.status !== "done") {
        setCelebrate(true);
        notify("success", `Exercice ${exercise.number} terminé !`, "+50 XP · bravo.");
        window.setTimeout(() => setCelebrate(false), 2600);
      }
      onChange();
    } catch (err) {
      setItems((all) => all.map((i) => (i.key === item.key ? item : i)));
      notify("error", "Échec de l'enregistrement", err instanceof Error ? err.message : undefined);
    }
  };

  const done = items.filter((i) => i.checked).length;

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="relative overflow-hidden">
        <CardHeader
          title="Checklist de validation"
          icon={Check}
          subtitle={`${done}/${items.length} étapes · enregistrée automatiquement`}
          action={
            <div className="flex gap-1.5">
              <Badge tone="info">
                <User className="size-3" /> Déclaré
              </Badge>
              <Badge tone="accent">
                <Bot className="size-3" /> Validé par test
              </Badge>
            </div>
          }
        />
        <ul className="divide-y divide-line-soft">
          {items.map((item) => (
            <li key={item.key}>
              <button
                onClick={() => toggle(item)}
                className="group flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors hover:bg-surface/50"
                aria-pressed={item.checked}
              >
                <motion.span
                  animate={{ scale: item.checked ? [1, 1.25, 1] : 1 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-[2px] border transition-colors",
                    item.checked
                      ? item.source === "auto"
                        ? "border-accent bg-accent text-on-accent"
                        : "border-info bg-info text-on-accent"
                      : "border-line group-hover:border-faint",
                  )}
                >
                  {item.checked && (
                    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden>
                      <motion.path
                        d="M3.5 8.5 L6.6 11.4 L12.5 4.8"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </svg>
                  )}
                </motion.span>
                <span className={cn("flex-1 text-sm", item.checked && "text-muted")}>{item.label}</span>
                {item.auto && !item.checked && (
                  <span className="flex items-center gap-1 text-[11px] text-faint" title="Peut être validé par l'onglet Tests">
                    <FlaskConical className="size-3" /> auto possible
                  </span>
                )}
                {item.checked && (
                  <Badge tone={item.source === "auto" ? "accent" : "info"}>
                    {item.source === "auto" ? "test" : "déclaré"}
                  </Badge>
                )}
                <span className="w-16 text-right font-mono text-[10px] uppercase text-faint">{STAGE_LABELS[item.stage]}</span>
              </button>
            </li>
          ))}
        </ul>

        <AnimatePresence>
          {celebrate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 grid place-items-center bg-card/90"
            >
              <motion.div
                initial={{ scale: 0.6, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 14 }}
                className="text-center"
              >
                <InkMark kind="check" className="mx-auto size-12" />
                <p className="serif mt-3 text-[30px]">Exercice validé.</p>
                <p className="text-sm text-muted">Pensez à pousser votre travail sur GitHub.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
      <p className="mt-3 text-xs text-faint">
        « Déclaré » : vous affirmez l'avoir fait. « Validé par test » : un contrôle automatique de l'onglet Tests a
        vérifié votre API réelle. Recocher manuellement une case remplace la validation automatique.
      </p>
    </div>
  );
}

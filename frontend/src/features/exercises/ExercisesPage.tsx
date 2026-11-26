import { motion } from "framer-motion";
import { FlaskConical, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHelp } from "../../components/Guidance";
import { Badge, Card, ErrorBox, PageHeader, ProgressBar, Skeleton, stagger } from "../../components/ui";
import type { ExerciseSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn } from "../../lib/utils";

const STATUS = {
  todo: { label: "À faire", tone: "neutral" },
  in_progress: { label: "En cours", tone: "info" },
  done: { label: "Terminé", tone: "accent" },
} as const;

export function Difficulty({ level }: { level: number }) {
  return (
    <span className="flex gap-0.5" title={`Difficulté indicative ${level}/5`} aria-label={`Difficulté ${level} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cn("h-2.5 w-1 rounded-full", i <= level ? "bg-warn" : "bg-line")} />
      ))}
    </span>
  );
}

export default function ExercisesPage() {
  const { data, error, loading, reload } = useApi<ExerciseSummary[]>("/api/exercises");

  return (
    <>
      <PageHeader
        eyebrow="Module API (+ Git)"
        title="Mes exercices"
        description="Les 9 exercices du support de cours. Chaque exercice : consignes, explications, workspace, tests réels, indices progressifs, documentation et checklist."
      />
      <PageHelp id="exercises" title="Par où commencer ?">
        Faites les exercices <strong>dans l'ordre</strong> : chacun s'appuie sur le précédent. Commencez par
        l'exercice 1 (CatFacts). Les barres orange indiquent la difficulté. Les exercices marqués « Lab prévu »
        ont déjà leurs consignes, leur espace interactif arrivera plus tard.
      </PageHelp>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      )}
      {data && (
        <motion.div variants={stagger.container} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((exercise) => {
            const status = STATUS[exercise.progress.status];
            return (
              <motion.div key={exercise.slug} variants={stagger.item}>
                <Link to={`/exercises/${exercise.slug}`} className="block h-full">
                  <Card interactive className="flex h-full flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs text-faint">EXERCICE {String(exercise.number).padStart(2, "0")}</span>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>
                    <h2 className="mt-2 text-base font-semibold">{exercise.title}</h2>
                    <p className="mt-1 flex-1 text-sm text-muted">{exercise.subtitle}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-faint">
                      <Difficulty level={exercise.difficulty} />
                      {exercise.labAvailable ? (
                        <span className="flex items-center gap-1 text-accent/80">
                          <FlaskConical className="size-3.5" /> Lab interactif
                        </span>
                      ) : (
                        <span className="flex items-center gap-1">
                          <Lock className="size-3.5" /> Lab prévu phase {exercise.phase}
                        </span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar value={exercise.progress.percent} tone={exercise.progress.status === "done" ? "accent" : "info"} />
                      <span className="num font-mono text-[11px] text-faint">
                        {exercise.progress.checked}/{exercise.progress.total}
                      </span>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </>
  );
}

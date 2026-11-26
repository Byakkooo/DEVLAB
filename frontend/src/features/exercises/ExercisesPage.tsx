import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHelp } from "../../components/Guidance";
import { EASE_INK, ErrorBox, PageHeader, ProgressBar, Skeleton } from "../../components/ui";
import type { ExerciseSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn } from "../../lib/utils";

const STATUS = {
  todo: { label: "À faire", className: "text-faint" },
  in_progress: { label: "En cours", className: "text-info" },
  done: { label: "Terminé", className: "text-accent" },
} as const;

/** Difficulté indicative : cinq traits, comme une échelle de mesure. */
export function Difficulty({ level }: { level: number }) {
  return (
    <span className="flex items-end gap-[3px]" role="img" title={`Difficulté indicative ${level}/5`} aria-label={`Difficulté ${level} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={cn("w-[3px]", i <= level ? "bg-fg" : "bg-line")} style={{ height: 4 + i * 2 }} />
      ))}
    </span>
  );
}

function ExerciseRow({ exercise, index }: { exercise: ExerciseSummary; index: number }) {
  const status = STATUS[exercise.progress.status];
  return (
    <motion.li
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.5, ease: EASE_INK }}
    >
      <Link
        to={`/exercises/${exercise.slug}`}
        className="group grid grid-cols-[4rem_1fr] gap-x-4 gap-y-3 border-b border-line py-7 sm:grid-cols-[6rem_1fr_11rem_2rem] sm:items-center"
      >
        <span className="display num text-[44px] leading-none text-faint transition-colors duration-300 group-hover:text-signal sm:text-[56px]">
          {String(exercise.number).padStart(2, "0")}
        </span>
        <span className="min-w-0">
          <span className="serif block text-[26px] leading-tight transition-transform duration-300 group-hover:translate-x-1 sm:text-[30px]">
            {exercise.title}
          </span>
          <span className="mt-1.5 block text-[15px] text-muted">{exercise.subtitle}</span>
        </span>
        <span className="col-start-2 flex flex-col gap-2 sm:col-start-auto">
          <span className="flex items-center justify-between gap-3">
            <span className={cn("font-mono text-[10.5px] uppercase tracking-[0.12em]", status.className)}>{status.label}</span>
            <Difficulty level={exercise.difficulty} />
          </span>
          <ProgressBar value={exercise.progress.percent} height="h-[2px]" label={`Progression ${exercise.title}`} />
          <span className="num font-mono text-[11px] text-faint">
            {exercise.progress.checked}/{exercise.progress.total} étapes
          </span>
        </span>
        <ArrowRight
          className="hidden size-5 text-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-fg sm:block"
          aria-hidden
        />
      </Link>
    </motion.li>
  );
}

export default function ExercisesPage() {
  const { data, error, loading, reload } = useApi<ExerciseSummary[]>("/api/exercises");
  const withLab = data?.filter((e) => e.labAvailable) ?? [];
  const later = data?.filter((e) => !e.labAvailable) ?? [];

  return (
    <>
      <PageHeader
        eyebrow="Module API (+ Git) · support de Yamine BAGHDADI"
        title="Exercices"
        description="Neuf expériences, dans l'ordre du cours. Chacune s'appuie sur la précédente."
      />
      <PageHelp id="exercises" title="Par où commencer ?">
        Faites les exercices <strong>dans l'ordre</strong>, en commençant par le 01. Les petites barres indiquent la
        difficulté. Les exercices de la seconde partie ont déjà leurs consignes ; leur espace interactif arrive plus tard.
      </PageHelp>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && (
        <div className="space-y-6" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      )}
      {data && (
        <div className="space-y-16">
          <section aria-labelledby="with-lab">
            <div className="flex items-baseline justify-between border-b border-fg pb-3">
              <h2 id="with-lab" className="label-xs text-fg">
                Partie I — avec laboratoire interactif
              </h2>
              <span className="num font-mono text-[11px] text-faint">{withLab.length} exercices</span>
            </div>
            <ol>
              {withLab.map((exercise, i) => (
                <ExerciseRow key={exercise.slug} exercise={exercise} index={i} />
              ))}
            </ol>
          </section>
          <section aria-labelledby="later">
            <div className="flex items-baseline justify-between border-b border-fg pb-3">
              <h2 id="later" className="label-xs text-fg">
                Partie II — consignes disponibles, laboratoire en phase 3
              </h2>
              <span className="num font-mono text-[11px] text-faint">{later.length} exercices</span>
            </div>
            <ol>
              {later.map((exercise, i) => (
                <ExerciseRow key={exercise.slug} exercise={exercise} index={i + withLab.length} />
              ))}
            </ol>
          </section>
        </div>
      )}
    </>
  );
}

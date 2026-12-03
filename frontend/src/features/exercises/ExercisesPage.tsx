import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { PageHelp } from "../../components/Guidance";
import { EASE_INK, ErrorBox, PageHeader, ProgressBar, Skeleton, Tabs } from "../../components/ui";
import type { ExerciseSummary, ModuleDetail, ModuleKey } from "../../lib/types";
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
          {exercise.code}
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
  const modules = useApi<ModuleDetail[]>("/api/modules");
  const progress = useApi<{ currentModule: ModuleKey }>("/api/progress");
  const [params, setParams] = useSearchParams();
  const requested = params.get("module");
  const active = (modules.data?.find((m) => m.key === requested)?.key ?? progress.data?.currentModule ?? "api") as ModuleKey;
  const module = modules.data?.find((m) => m.key === active);
  const bySlug = new Map((data ?? []).map((e) => [e.slug, e]));
  let index = 0;

  return (
    <>
      <PageHeader
        eyebrow={module ? `${module.code} · ${module.support}` : "Exercices"}
        title="Exercices"
        description={module?.summary ?? "Les exercices de vos modules de cours, dans l'ordre."}
      />
      {modules.data && (
        <div className="-mt-4 mb-10 border-b border-line">
          <Tabs
            layoutId="module-tab"
            value={active}
            onChange={(key) => setParams({ module: key }, { replace: true })}
            tabs={modules.data.map((m) => ({ key: m.key, label: `${m.code} · ${m.title}` }))}
          />
        </div>
      )}
      <PageHelp id="exercises" title="Par où commencer ?">
        Choisissez votre module en haut, puis faites les exercices <strong>dans l'ordre</strong> : chacun s'appuie sur le
        précédent. Les petites barres indiquent la difficulté.
      </PageHelp>
      {(error || modules.error) && <ErrorBox message={error ?? modules.error ?? ""} onRetry={reload} />}
      {(loading || modules.loading) && !module && (
        <div className="space-y-6" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      )}
      {data && module && (
        <div className="space-y-16" key={module.key}>
          {module.parts.map((part) => {
            const items = part.exercises.map((e) => bySlug.get(e.slug)).filter((e): e is ExerciseSummary => !!e);
            return (
              <section key={part.title} aria-label={part.title}>
                <div className="flex items-baseline justify-between border-b border-fg pb-3">
                  <h2 className="label-xs text-fg">{part.title}</h2>
                  <span className="num font-mono text-[11px] text-faint">{items.length} exercices</span>
                </div>
                <ol>
                  {items.map((exercise) => (
                    <ExerciseRow key={exercise.slug} exercise={exercise} index={index++} />
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

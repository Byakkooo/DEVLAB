import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { EASE_INK, ErrorBox, PageHeader, ProgressBar, Skeleton } from "../../components/ui";
import type { ModuleDetail, ProgressSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn } from "../../lib/utils";

export default function ModulesPage() {
  const modules = useApi<ModuleDetail[]>("/api/modules");
  const progress = useApi<ProgressSummary>("/api/progress");

  return (
    <>
      <PageHeader
        eyebrow="Travail"
        title="Modules"
        description="Les modules de l'UE DevSecOps suivis dans DEVLAB, dans l'ordre de l'année."
      />
      {modules.error && <ErrorBox message={modules.error} onRetry={modules.reload} />}
      {modules.loading && !modules.data && <Skeleton className="h-64" />}
      <ol className="border-t border-fg">
        {modules.data?.map((module, i) => {
          const stats = progress.data?.modules.find((m) => m.key === module.key);
          const current = progress.data?.currentModule === module.key;
          const count = module.parts.reduce((sum, part) => sum + part.exercises.length, 0);
          return (
            <motion.li
              key={module.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: EASE_INK }}
              className="grid gap-6 border-b border-line py-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-2">
                <p className={cn("display text-[64px] leading-none", current ? "text-signal" : "text-faint")}>{module.code}</p>
                {current && <p className="label-xs mt-2 text-signal">Module en cours</p>}
              </div>
              <div className="lg:col-span-6">
                <h2 className="serif text-[32px] leading-tight">{module.title}</h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-faint">{module.support}</p>
                <p className="mt-3 max-w-xl text-[15.5px] leading-relaxed text-muted">{module.summary}</p>
                <ul className="mt-4 space-y-1 text-[14px] text-fg/85">
                  {module.parts.map((part) => (
                    <li key={part.title}>
                      {part.title} <span className="num font-mono text-[11px] text-faint">· {part.exercises.length}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between gap-6 lg:col-span-4">
                {stats ? (
                  <div>
                    <div className="mb-2 flex items-baseline justify-between text-[13px]">
                      <span className="text-muted">
                        {stats.done} / {count} exercices terminés
                      </span>
                      <span className="num font-mono">{stats.percent}%</span>
                    </div>
                    <ProgressBar value={stats.percent} label={`Progression du module ${module.code}`} />
                  </div>
                ) : (
                  <Skeleton className="h-6" />
                )}
                <Link
                  to={`/exercises?module=${module.key}`}
                  className="group inline-flex items-center gap-2 self-start text-[14.5px] font-medium"
                >
                  Ouvrir les exercices
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            </motion.li>
          );
        })}
      </ol>
      <p className="mt-8 max-w-2xl text-[13.5px] text-faint">
        Un nouveau module s'ajoute dans <code className="font-mono text-[12px]">backend/app/content/</code> : ses
        exercices apparaissent alors ici, dans la liste des exercices et dans l'Atlas.
      </p>
    </>
  );
}

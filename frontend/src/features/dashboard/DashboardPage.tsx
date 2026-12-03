import { motion } from "framer-motion";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ActivityList } from "../../components/ActivityList";
import { Atlas, AtlasLegend } from "../../components/Atlas";
import { PageHelp, Term } from "../../components/Guidance";
import {
  AnimatedNumber,
  Button,
  EASE_INK,
  EmptyState,
  ErrorBox,
  ProgressBar,
  RevealText,
  Section,
  Skeleton,
  StatusDot,
} from "../../components/ui";
import { usePreferences } from "../../context/Preferences";
import { useToast } from "../../context/Toast";
import { api } from "../../lib/api";
import { atlasSummary } from "../../lib/atlas";
import { MODULE_CODES, MODULE_TITLES } from "../../lib/modules";
import type { Dashboard } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn, formatMs, timeAgo } from "../../lib/utils";
import { DevSecOpsLoop } from "./DevSecOpsLoop";
import { TasksCard } from "./TasksCard";

const STATUS_LABEL = { todo: "À faire", in_progress: "En cours", done: "Terminé" } as const;

export function DashboardPage() {
  const { data, error, loading, reload } = useApi<Dashboard>("/api/dashboard");
  const notify = useToast();
  const { guided } = usePreferences();
  const [checking, setChecking] = useState(false);
  const [showLoop, setShowLoop] = useState(false);

  const statuses = useMemo(
    () => Object.fromEntries((data?.summary.exercises ?? []).map((e) => [e.slug, e.status])),
    [data],
  );

  const runMonitoring = async () => {
    setChecking(true);
    try {
      await api.post("/api/monitoring/run");
      await reload();
    } catch (err) {
      notify("error", "Vérification impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setChecking(false);
    }
  };

  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;
  if (loading && !data) return <DashboardSkeleton />;
  if (!data) return null;

  const { summary } = data;
  const moduleKey = summary.currentModule;
  const moduleExercises = summary.exercises.filter((e) => e.module === moduleKey);
  const next = moduleExercises.find((e) => e.status !== "done") ?? summary.exercises.find((e) => e.status !== "done");
  const atlas = atlasSummary(statuses, moduleKey);

  return (
    <div className="space-y-14">
      <PageHelp id="dashboard" title="Votre espace de travail">
        Le grand bloc du haut vous dit <strong>où reprendre</strong> : un clic sur le bouton vert et vous êtes dans
        l'exercice. Les mots soulignés en pointillés s'expliquent au survol, par exemple <Term>API</Term>.
      </PageHelp>

      {/* ------------------------------------------------ Reprendre */}
      <section className="grid gap-10 lg:grid-cols-12" aria-labelledby="resume-heading">
        <div className="lg:col-span-8">
          <p className="label-xs">{next ? "Reprendre où vous en étiez" : "Module terminé"}</p>
          {next ? (
            <>
              <h1 id="resume-heading" className="mt-4">
                <span className="block font-mono text-[13px] text-signal">
                  {MODULE_CODES[next.module]} · {MODULE_TITLES[next.module]} · EX—{next.code}
                </span>
                <RevealText text={next.title} className="display mt-2 block text-[48px] sm:text-[64px]" />
              </h1>
              <div className="mt-6 flex max-w-lg items-center gap-4">
                <ProgressBar value={next.percent} label={`Progression de l'exercice ${next.code}`} />
                <span className="num shrink-0 font-mono text-[12px] text-muted">
                  {next.checked}/{next.total} étapes
                </span>
              </div>
              <motion.div
                className="mt-8 flex flex-wrap items-center gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.5, ease: EASE_INK }}
              >
                <Link to={`/exercises/${next.slug}`}>
                  <Button variant="primary" icon={ArrowRight}>
                    {next.status === "todo" ? "Commencer" : "Continuer"}
                  </Button>
                </Link>
                <Link
                  to={`/exercises/${next.slug}?tab=indices`}
                  className="text-[14px] text-muted underline-offset-4 hover:text-fg hover:underline"
                >
                  Je suis bloqué
                </Link>
              </motion.div>
            </>
          ) : (
            <h1 id="resume-heading" className="display mt-4 text-[48px]">
              Tous les exercices disponibles sont validés.
            </h1>
          )}
        </div>

        <aside
          className="border-t border-line pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
          aria-label="Votre niveau"
        >
          <p className="label-xs">Niveau</p>
          <p className="display mt-2 text-[72px] leading-none">
            <AnimatedNumber value={summary.level.level} />
          </p>
          <ProgressBar value={summary.level.percent} tone="violet" className="mt-4" label="Progression vers le niveau suivant" />
          <p className="num mt-2 font-mono text-[12px] text-muted">
            {summary.level.xp} XP · encore {summary.level.nextLevel - summary.level.xp} pour le niveau {summary.level.level + 1}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-y-4 text-[13px]">
            <div>
              <dt className="text-faint">Exercices terminés</dt>
              <dd className="num serif text-[26px]">
                {summary.done}
                <span className="text-[16px] text-faint">/{summary.total}</span>
              </dd>
            </div>
            <div>
              <dt className="text-faint">Notions acquises</dt>
              <dd className="num serif text-[26px]">
                {atlas.acquired}
                <span className="text-[16px] text-faint">/{atlas.total}</span>
              </dd>
            </div>
            {!guided && (
              <>
                <div>
                  <dt className="text-faint">Contrôles réussis</dt>
                  <dd className="num serif text-[26px] text-accent">{summary.tests.passed}</dd>
                </div>
                <div>
                  <dt className="text-faint">Contrôles échoués</dt>
                  <dd className="num serif text-[26px] text-danger">{summary.tests.failed}</dd>
                </div>
              </>
            )}
          </dl>
          <Link to="/progress" className="mt-5 inline-block text-[13px] text-muted underline-offset-4 hover:text-fg hover:underline">
            Détail de la progression →
          </Link>
        </aside>
      </section>

      {/* ------------------------------------------------ Atlas */}
      <Section
        label={`Fig. 01 — Atlas des notions · ${MODULE_CODES[moduleKey]}`}
        title="Ce que vous savez déjà, ce qui vient ensuite"
        action={<AtlasLegend />}
      >
        <div className="grid-bg border border-line bg-card/50 px-2 pb-4 pt-8 sm:px-6">
          <Atlas statuses={statuses} compact module={moduleKey} />
        </div>
      </Section>

      {/* ------------------------------------------------ Exercices + journal */}
      <div className="grid gap-12 lg:grid-cols-12">
        <Section
          label={`Index · ${MODULE_CODES[moduleKey]}`}
          title={MODULE_TITLES[moduleKey]}
          className="lg:col-span-7"
          action={
            <Link to={`/exercises?module=${moduleKey}`} className="text-[13px] text-muted hover:text-fg">
              Tout voir →
            </Link>
          }
        >
          <ol>
            {moduleExercises.map((exercise) => (
              <li key={exercise.slug}>
                <Link
                  to={`/exercises/${exercise.slug}`}
                  className="group grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 border-b border-line-soft py-3.5 transition-colors hover:bg-card/60"
                >
                  <span className={cn("num font-mono text-[12px]", exercise.slug === next?.slug ? "text-signal" : "text-faint")}>
                    EX—{exercise.code}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] transition-transform duration-200 group-hover:translate-x-0.5">
                      {exercise.title}
                    </span>
                    {exercise.status !== "todo" && (
                      <ProgressBar
                        value={exercise.percent}
                        className="mt-2 max-w-[220px]"
                        height="h-[2px]"
                        label={`Progression ${exercise.title}`}
                      />
                    )}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10.5px] uppercase tracking-[0.1em]",
                      exercise.status === "done" ? "text-accent" : exercise.status === "in_progress" ? "text-info" : "text-faint",
                    )}
                  >
                    {STATUS_LABEL[exercise.status]}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Section>

        <div className="space-y-12 lg:col-span-5">
          <Section
            label="Journal"
            title="Dernières actions"
            action={
              <Link to="/journal" className="text-[13px] text-muted hover:text-fg">
                Journal →
              </Link>
            }
          >
            {data.activity.length === 0 ? (
              <EmptyState title="Rien encore." description="Vos actions s'inscriront ici, comme dans un carnet." />
            ) : (
              <ActivityList items={data.activity} />
            )}
          </Section>
          <TasksCard tasks={data.tasks} onChange={reload} />
        </div>
      </div>

      {/* ------------------------------------------------ Boucle DevSecOps */}
      {guided && !showLoop ? (
        <button
          onClick={() => setShowLoop(true)}
          className="group flex w-full items-center justify-between gap-4 border-y border-line py-5 text-left"
        >
          <span>
            <span className="label-xs block">Pour aller plus loin</span>
            <span className="serif mt-1 block text-[22px]">La boucle DevSecOps, en 8 étapes</span>
          </span>
          <ArrowRight className="size-5 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
        </button>
      ) : (
        <Section label="Fig. 02" title="La boucle DevSecOps">
          <DevSecOpsLoop stages={data.loop} />
        </Section>
      )}

      {/* ------------------------------------------------ Mode expert : état des services */}
      {!guided && (
        <Section
          label="Instruments"
          title="État des services"
          action={
            <Button size="sm" variant="ghost" icon={RefreshCw} loading={checking} onClick={runMonitoring}>
              Vérifier
            </Button>
          }
        >
          <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.apis.map((check) => (
              <div key={check.target} className="border-l border-line pl-4">
                <dt className="flex items-center gap-2 text-[13px] text-muted">
                  <StatusDot tone={check.ok ? "ok" : "error"} /> {check.target}
                </dt>
                <dd className="num mt-1 font-mono text-[15px]">
                  {check.ok ? formatMs(check.latencyMs) : (check.error ?? check.statusCode)}
                </dd>
                <dd className="text-[11px] text-faint">{timeAgo(check.createdAt)}</dd>
              </div>
            ))}
            <div className="border-l border-line pl-4">
              <dt className="text-[13px] text-muted">Projet fil rouge</dt>
              <dd className="mt-1 text-[14px]">Non démarré</dd>
              <dd className="text-[11px] text-faint">prévu en phase {data.capstone.phase}</dd>
            </div>
            <div className="border-l border-line pl-4">
              <dt className="text-[13px] text-muted">Pipeline CI/CD</dt>
              <dd className="mt-1 text-[14px]">Non connecté</dd>
              <dd className="text-[11px] text-faint">prévu en phase {data.pipeline.phase}</dd>
            </div>
            {data.apis.length === 0 && (
              <p className="text-[13px] text-faint sm:col-span-2">Aucune vérification d'API : cliquez sur « Vérifier ».</p>
            )}
          </dl>
        </Section>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-10" role="status" aria-busy="true" aria-label="Chargement de votre espace">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-10 w-40" />
        </div>
        <Skeleton className="h-48 lg:col-span-4" />
      </div>
      <Skeleton className="h-96" />
    </div>
  );
}

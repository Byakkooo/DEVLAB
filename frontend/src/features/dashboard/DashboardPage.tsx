import { motion } from "framer-motion";
import {
  Activity as ActivityIcon,
  ArrowRight,
  Award,
  CircleCheck,
  CircleX,
  Clock,
  FlagTriangleRight,
  FlaskConical,
  ListChecks,
  RefreshCw,
  Server,
  Target,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ActivityList } from "../../components/ActivityList";
import {
  AnimatedNumber,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorBox,
  ProgressBar,
  Skeleton,
  StatusDot,
  stagger,
} from "../../components/ui";
import { PageHelp, Term } from "../../components/Guidance";
import { usePreferences } from "../../context/Preferences";
import { useToast } from "../../context/Toast";
import { api } from "../../lib/api";
import type { Dashboard } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { formatMs, timeAgo } from "../../lib/utils";
import { DevSecOpsLoop } from "./DevSecOpsLoop";
import { TasksCard } from "./TasksCard";

const STATUS_LABEL = { todo: "À faire", in_progress: "En cours", done: "Terminé" } as const;

export function DashboardPage() {
  const { data, error, loading, reload } = useApi<Dashboard>("/api/dashboard");
  const notify = useToast();
  const [checking, setChecking] = useState(false);
  const [showLoop, setShowLoop] = useState(false);
  const { guided } = usePreferences();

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
  const nextExercise = summary.exercises.find((e) => e.status !== "done");
  const earnedBadges = summary.badges.filter((b) => b.earned);
  const acquiredSkills = summary.skills.filter((s) => s.percent > 0).sort((a, b) => b.percent - a.percent);

  return (
    <motion.div variants={stagger.container} initial="hidden" animate="show" className="space-y-5">
      <PageHelp id="dashboard" title="Bienvenue ! Ici, c'est votre tableau de bord.">
        Il résume où vous en êtes. Le plus simple : cliquez sur le bouton vert <strong>Continuer</strong>, il vous
        emmène directement à l'exercice à faire. Les mots soulignés en pointillés s'expliquent quand on passe la souris
        dessus, par exemple <Term>API</Term>.
      </PageHelp>
      {/* En-tête + niveau */}
      <motion.div variants={stagger.item} className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Card className="relative overflow-hidden p-6">
          <div className="grid-bg absolute inset-0 opacity-60" aria-hidden />
          <div className="relative">
            <p className="label-xs">Module en cours · {data.module.title}</p>
            {guided ? (
              <>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                  {summary.done === 0 && summary.inProgress === 0 ? "Prêt à commencer ?" : "Content de vous revoir !"}
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-muted">
                  {nextExercise
                    ? `Votre prochaine étape : l'exercice ${nextExercise.number}, « ${nextExercise.title} ». Un exercice à la fois, à votre rythme.`
                    : "Tous les exercices disponibles sont terminés. Bravo !"}
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                  Cockpit <span className="text-accent">DevSecOps</span>
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-muted">
                  Toutes les valeurs ci-dessous sont calculées à partir de vos actions réelles : cases cochées, contrôles
                  exécutés, journal IA. Rien n'est simulé.
                </p>
              </>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {nextExercise && (
                <Link to={`/exercises/${nextExercise.slug}`}>
                  <Button variant="primary" icon={ArrowRight}>
                    {guided ? "Continuer" : `Continuer : Ex${nextExercise.number} ${nextExercise.title}`}
                  </Button>
                </Link>
              )}
              {!guided && (
                <Link to="/playground">
                  <Button>Ouvrir l'API Playground</Button>
                </Link>
              )}
            </div>
            <div className="mt-6 max-w-md">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-muted">Progression du module</span>
                <span className="num font-mono text-fg">{data.module.percent}%</span>
              </div>
              <ProgressBar value={data.module.percent} height="h-2" />
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <p className="label-xs">Niveau</p>
            <Link to="/progress" className="text-xs text-muted hover:text-fg">
              Détails →
            </Link>
          </div>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-mono text-5xl font-semibold leading-none text-accent">
              <AnimatedNumber value={summary.level.level} />
            </span>
            <span className="pb-1 text-sm text-muted">
              <AnimatedNumber value={summary.level.xp} /> XP
            </span>
          </div>
          <ProgressBar value={summary.level.percent} tone="violet" className="mt-4" />
          <p className="mt-1.5 text-xs text-faint num">
            {summary.level.nextLevel - summary.level.xp} XP avant le niveau {summary.level.level + 1}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {earnedBadges.length === 0 ? (
              <p className="text-xs text-faint">Aucun badge pour l'instant — ils se gagnent par des actions réelles.</p>
            ) : (
              earnedBadges.map((b) => (
                <Badge key={b.key} tone="violet">
                  <Award className="size-3" />
                  {b.label}
                </Badge>
              ))
            )}
          </div>
        </Card>
      </motion.div>

      {/* KPI */}
      <motion.div variants={stagger.item} className={guided ? "grid grid-cols-2 gap-4" : "grid grid-cols-2 gap-4 lg:grid-cols-4"}>
        <Kpi icon={CircleCheck} label="Exercices terminés" value={summary.done} suffix={` / ${summary.total}`} tone="text-accent" />
        <Kpi icon={ListChecks} label="Exercices en cours" value={summary.inProgress} tone="text-info" />
        {!guided && (
          <>
        <Kpi icon={FlaskConical} label="Contrôles réussis" value={summary.tests.passed} tone="text-accent" hint="Résultats réels enregistrés" />
        <Kpi icon={CircleX} label="Contrôles échoués" value={summary.tests.failed} tone="text-danger" hint="Résultats réels enregistrés" />
          </>
        )}
      </motion.div>

      {/* Boucle DevSecOps */}
      {guided && !showLoop ? (
        <motion.div variants={stagger.item}>
          <button
            onClick={() => setShowLoop(true)}
            className="card flex w-full items-center gap-3 p-4 text-left transition-colors hover:border-faint/50"
          >
            <Workflow className="size-5 text-violet" />
            <span className="flex-1">
              <span className="block text-sm font-medium">Pour aller plus loin : la boucle DevSecOps</span>
              <span className="text-xs text-muted">
                Les 8 étapes de la vie d'un logiciel, et où se situent vos exercices. Facultatif pour débuter.
              </span>
            </span>
            <ArrowRight className="size-4 text-faint" />
          </button>
        </motion.div>
      ) : (
      <motion.div variants={stagger.item}>
        <Card>
          <CardHeader
            title="Boucle DevSecOps"
            icon={Workflow}
            subtitle="Cliquez sur une étape : définition, outils et vos tâches liées"
          />
          <div className="p-5">
            <DevSecOpsLoop stages={data.loop} />
          </div>
        </Card>
      </motion.div>
      )}

      <motion.div variants={stagger.item} className="grid gap-5 lg:grid-cols-3">
        {/* Exercices */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Exercices du module"
            icon={ListChecks}
            action={
              <Link to="/exercises" className="text-xs text-muted hover:text-fg">
                Tout voir →
              </Link>
            }
          />
          <ul className="divide-y divide-line-soft">
            {summary.exercises.map((exercise) => (
              <li key={exercise.slug}>
                <Link
                  to={`/exercises/${exercise.slug}`}
                  className="group flex items-center gap-4 px-5 py-2.5 transition-colors hover:bg-surface/50"
                >
                  <span className="w-8 font-mono text-xs text-faint">Ex{exercise.number}</span>
                  <span className="min-w-0 flex-1 truncate text-sm group-hover:text-fg">{exercise.title}</span>
                  <Badge tone={exercise.status === "done" ? "accent" : exercise.status === "in_progress" ? "info" : "neutral"}>
                    {STATUS_LABEL[exercise.status]}
                  </Badge>
                  <div className="hidden w-32 items-center gap-2 sm:flex">
                    <ProgressBar value={exercise.percent} tone={exercise.status === "done" ? "accent" : "info"} />
                    <span className="num w-8 text-right font-mono text-[11px] text-faint">{exercise.percent}%</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {/* Activité */}
        <Card>
          <CardHeader
            title="Dernières activités"
            icon={ActivityIcon}
            action={
              <Link to="/journal" className="text-xs text-muted hover:text-fg">
                Journal →
              </Link>
            }
          />
          <div className="p-4">
            {data.activity.length === 0 ? (
              <EmptyState icon={ActivityIcon} title="Pas encore d'activité" description="Ouvrez un exercice et cochez votre première étape." />
            ) : (
              <ActivityList items={data.activity} />
            )}
          </div>
        </Card>
      </motion.div>

      <motion.div variants={stagger.item} className={guided ? "grid gap-5 lg:grid-cols-2" : "grid gap-5 lg:grid-cols-3"}>
        <TasksCard tasks={data.tasks} onChange={reload} />

        {/* État des API */}
        {!guided && (
        <Card>
          <CardHeader
            title="État des API"
            icon={Server}
            action={
              <Button size="sm" variant="ghost" icon={RefreshCw} loading={checking} onClick={runMonitoring}>
                Vérifier
              </Button>
            }
          />
          {data.apis.length === 0 ? (
            <EmptyState
              icon={Server}
              title="Aucune vérification"
              description="Lancez une vérification réelle de CatFacts et PokéAPI."
            />
          ) : (
            <ul className="divide-y divide-line-soft">
              {data.apis.map((check) => (
                <li key={check.target} className="flex items-center gap-3 px-5 py-3">
                  <StatusDot tone={check.ok ? "ok" : "error"} pulse={check.ok} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">{check.target}</p>
                    <p className="text-[11px] text-faint">{timeAgo(check.createdAt)}</p>
                  </div>
                  <span className="font-mono text-xs text-muted num">{check.ok ? formatMs(check.latencyMs) : check.error ?? check.statusCode}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        )}

        {/* Compétences + statuts honnêtes */}
        <Card>
          <CardHeader title="Compétences travaillées" icon={Target} />
          <div className="space-y-3 p-5">
            {acquiredSkills.length === 0 ? (
              <p className="text-xs text-faint">Cochez des étapes d'exercices pour voir vos compétences progresser.</p>
            ) : (
              acquiredSkills.slice(0, 5).map((skill) => (
                <div key={skill.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span>{skill.label}</span>
                    <span className="num font-mono text-faint">{skill.percent}%</span>
                  </div>
                  <ProgressBar value={skill.percent} tone="info" />
                </div>
              ))
            )}
          </div>
        </Card>
      </motion.div>

      {!guided && (
      <motion.div variants={stagger.item} className="grid gap-4 md:grid-cols-3">
        <StatusTile
          icon={FlagTriangleRight}
          title="Projet fil rouge"
          value="Non démarré"
          detail={`Espace projet prévu en phase ${data.capstone.phase}.`}
        />
        <StatusTile
          icon={Workflow}
          title="Pipeline CI/CD"
          value="Non connecté"
          detail={`Workflows GitHub Actions prévus en phase ${data.pipeline.phase}.`}
        />
        <StatusTile icon={Clock} title="Temps de travail" value="Non mesuré" detail="Aucune mesure fiable n'est encore enregistrée." />
      </motion.div>
      )}

      {!guided && data.recentRuns.length > 0 && (
        <motion.div variants={stagger.item}>
          <Card>
            <CardHeader title="Derniers contrôles automatiques" icon={FlaskConical} />
            <ul className="divide-y divide-line-soft">
              {data.recentRuns.map((run) => (
                <li key={run.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  {run.passed ? <CircleCheck className="size-4 text-accent" /> : <CircleX className="size-4 text-danger" />}
                  <span className="min-w-0 flex-1 truncate">{run.label}</span>
                  <span className="hidden truncate font-mono text-[11px] text-faint md:block md:max-w-xs">{run.target}</span>
                  <span className="text-[11px] text-faint">{timeAgo(run.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  suffix,
  tone,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  suffix?: string;
  tone: string;
  hint?: string;
}) {
  return (
    <Card interactive className="p-4" title={hint}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">{label}</p>
        <Icon className={`size-4 ${tone}`} />
      </div>
      <p className="mt-2 font-mono text-3xl font-semibold">
        <AnimatedNumber value={value} />
        {suffix && <span className="text-base text-faint">{suffix}</span>}
      </p>
    </Card>
  );
}

function StatusTile({ icon: Icon, title, value, detail }: { icon: LucideIcon; title: string; value: string; detail: string }) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-surface">
        <Icon className="size-4 text-faint" />
      </div>
      <div>
        <p className="text-xs text-muted">{title}</p>
        <p className="text-sm font-medium">{value}</p>
        <p className="mt-0.5 text-xs text-faint">{detail}</p>
      </div>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <Skeleton className="h-56" />
        <Skeleton className="h-56" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  );
}

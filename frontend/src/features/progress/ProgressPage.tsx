import { motion } from "framer-motion";
import { Award, Info, Lock, Target, TrendingUp } from "lucide-react";
import { PageHelp } from "../../components/Guidance";
import { AnimatedNumber, Card, CardHeader, ErrorBox, PageHeader, ProgressBar, Skeleton, stagger } from "../../components/ui";
import type { ProgressSummary } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn } from "../../lib/utils";

const RULES = [
  ["Étape cochée manuellement", "+5 XP"],
  ["Étape validée par un test automatique", "+10 XP"],
  ["Exercice terminé (checklist complète)", "+50 XP"],
  ["Entrée dans le journal IA", "+10 XP"],
  ["Requête Playground", "+1 XP (max 50)"],
];

export default function ProgressPage() {
  const { data, error, loading, reload } = useApi<ProgressSummary>("/api/progress");
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (loading || !data) return <Skeleton className="h-96" />;
  const { level } = data;

  return (
    <>
      <PageHeader
        eyebrow="Personal"
        title="Progression"
        description="XP, niveaux et badges sont recalculés à chaque visite à partir de vos actions réelles en base de données."
      />
      <PageHelp id="progress" title="Comment gagner de l'XP ?">
        En avançant dans les exercices : chaque étape cochée rapporte de l'XP, et un exercice terminé rapporte un
        bonus. Le barème est affiché à droite. Prenez votre temps : la progression récompense le travail réel, pas la
        vitesse.
      </PageHelp>
      <motion.div variants={stagger.container} initial="hidden" animate="show" className="space-y-5">
        <motion.div variants={stagger.item} className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <Card className="p-6">
            <div className="flex flex-wrap items-end gap-6">
              <div>
                <p className="label-xs">Niveau</p>
                <p className="font-mono text-6xl font-semibold text-accent">
                  <AnimatedNumber value={level.level} />
                </p>
              </div>
              <div className="min-w-64 flex-1 pb-2">
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="num font-mono">
                    <AnimatedNumber value={level.xp} /> XP
                  </span>
                  <span className="num text-muted">
                    niveau {level.level + 1} à {level.nextLevel} XP
                  </span>
                </div>
                <ProgressBar value={level.percent} tone="violet" height="h-2.5" />
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Barème" icon={Info} />
            <ul className="divide-y divide-line-soft text-sm">
              {RULES.map(([label, xp]) => (
                <li key={label} className="flex justify-between px-5 py-2">
                  <span className="text-muted">{label}</span>
                  <span className="font-mono text-accent">{xp}</span>
                </li>
              ))}
            </ul>
          </Card>
        </motion.div>

        <motion.div variants={stagger.item}>
          <Card>
            <CardHeader
              title="Badges"
              icon={Award}
              subtitle="Motivation personnelle — un badge n'est PAS une compétence validée par l'école"
            />
            <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.badges.map((badge) => (
                <motion.div
                  key={badge.key}
                  whileHover={{ y: -2 }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-3",
                    badge.earned ? "border-violet/40 bg-violet/5" : "border-line-soft opacity-60",
                  )}
                >
                  <div
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-lg",
                      badge.earned ? "bg-violet/15 text-violet" : "bg-surface text-faint",
                    )}
                  >
                    {badge.earned ? <Award className="size-5" /> : <Lock className="size-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{badge.label}</p>
                    <p className="text-xs text-muted">{badge.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div variants={stagger.item} className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader title="Branches de compétences" icon={Target} subtitle="Le Skill Tree complet arrive en phase 4" />
            <div className="space-y-3 p-5">
              {data.skills.map((skill) => (
                <div key={skill.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span>{skill.label}</span>
                    <span className="num font-mono text-faint">
                      {skill.total ? `${skill.checked}/${skill.total}` : "aucun exercice lié pour l'instant"}
                    </span>
                  </div>
                  <ProgressBar value={skill.percent} tone="info" />
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="Progression par exercice" icon={TrendingUp} />
            <div className="space-y-3 p-5">
              {data.exercises.map((e) => (
                <div key={e.slug}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span>
                      <span className="font-mono text-faint">Ex{e.number}</span> {e.title}
                    </span>
                    <span className="num font-mono text-faint">
                      {e.checked}/{e.total}
                    </span>
                  </div>
                  <ProgressBar value={e.percent} tone={e.status === "done" ? "accent" : "info"} />
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </>
  );
}

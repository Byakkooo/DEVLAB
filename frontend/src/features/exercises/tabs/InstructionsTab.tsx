import { CircleCheck, FileText, Flag, ListChecks, Target, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardHeader } from "../../../components/ui";
import type { ExerciseDetail } from "../../../lib/types";

function List({ items, icon }: { items: string[]; icon: ReactNode }) {
  return (
    <ul className="space-y-2 p-5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-sm text-fg/90">
          <span className="mt-0.5 shrink-0">{icon}</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function InstructionsTab({ exercise }: { exercise: ExerciseDetail }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader title="Énoncé original du professeur" icon={FileText} subtitle="Support « 3 - API » — Yamine BAGHDADI" />
        <div className="border-l-2 border-warn/60 m-5 space-y-1.5 pl-4">
          {exercise.statement.map((line) => (
            <p key={line} className="text-sm leading-relaxed">
              {line}
            </p>
          ))}
        </div>
      </Card>
      <Card>
        <CardHeader title="Objectifs pédagogiques" icon={Target} />
        <List items={exercise.objectives} icon={<Target className="size-3.5 text-info" />} />
      </Card>
      <Card>
        <CardHeader title="Prérequis" icon={Flag} />
        <List items={exercise.prerequisites} icon={<Flag className="size-3.5 text-violet" />} />
      </Card>
      <Card>
        <CardHeader title="Fonctionnalités attendues" icon={Wrench} />
        <List items={exercise.features} icon={<Wrench className="size-3.5 text-muted" />} />
      </Card>
      <Card>
        <CardHeader title="Critères de validation" icon={ListChecks} />
        <List items={exercise.criteria} icon={<CircleCheck className="size-3.5 text-accent" />} />
      </Card>
    </div>
  );
}

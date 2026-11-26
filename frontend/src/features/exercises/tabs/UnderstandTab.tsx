import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { Markdown } from "../../../components/Markdown";
import { Card, EmptyState, stagger } from "../../../components/ui";
import type { ExerciseDetail } from "../../../lib/types";

export function UnderstandTab({ exercise }: { exercise: ExerciseDetail }) {
  if (exercise.understand.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={BookOpen}
          title="Fiches « Comprendre » prévues avec le lab"
          description={`Les explications détaillées de cet exercice seront rédigées en phase ${exercise.phase}. Les consignes sont déjà disponibles.`}
        />
      </Card>
    );
  }
  return (
    <motion.div variants={stagger.container} initial="hidden" animate="show" className="grid gap-5 lg:grid-cols-2">
      {exercise.understand.map((section, index) => (
        <motion.div key={section.title} variants={stagger.item}>
          <Card className="h-full p-5">
            <div className="mb-3 flex items-center gap-2.5">
              <span className="grid size-6 place-items-center rounded-md border border-line bg-surface font-mono text-[11px] text-info">
                {index + 1}
              </span>
              <h3 className="font-medium">{section.title}</h3>
            </div>
            <Markdown>{section.body}</Markdown>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}

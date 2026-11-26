import { motion } from "framer-motion";
import {
  Bot,
  CalendarCheck,
  CalendarPlus,
  CircleCheck,
  FileCode,
  FlaskConical,
  KeyRound,
  Lightbulb,
  NotebookPen,
  SquareCheck,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Activity } from "../lib/types";
import { timeAgo } from "../lib/utils";
import { stagger } from "./ui";

const ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  checklist: { icon: SquareCheck, color: "text-info" },
  exercise_done: { icon: Trophy, color: "text-accent" },
  test: { icon: FlaskConical, color: "text-violet" },
  hint: { icon: Lightbulb, color: "text-warn" },
  solution: { icon: KeyRound, color: "text-warn" },
  doc: { icon: NotebookPen, color: "text-info" },
  code: { icon: FileCode, color: "text-info" },
  ai_log: { icon: Bot, color: "text-violet" },
  task: { icon: CalendarPlus, color: "text-muted" },
  task_done: { icon: CalendarCheck, color: "text-accent" },
};

export function ActivityList({ items }: { items: Activity[] }) {
  return (
    <motion.ol variants={stagger.container} initial="hidden" animate="show" className="relative space-y-3">
      <span className="absolute bottom-2 left-[13px] top-2 w-px bg-line-soft" aria-hidden />
      {items.map((activity) => {
        const { icon: Icon, color } = ICONS[activity.kind] ?? { icon: CircleCheck, color: "text-muted" };
        const content = (
          <>
            <span className="relative grid size-7 shrink-0 place-items-center rounded-full border border-line bg-card">
              <Icon className={`size-3.5 ${color}`} />
            </span>
            <span className="min-w-0 flex-1 pt-1">
              <span className="block text-[13px] leading-snug text-fg/90">{activity.label}</span>
              <span className="text-[11px] text-faint">{timeAgo(activity.createdAt)}</span>
            </span>
          </>
        );
        return (
          <motion.li key={activity.id} variants={stagger.item}>
            {activity.exercise ? (
              <Link to={`/exercises/${activity.exercise}`} className="flex gap-3 rounded-md transition-colors hover:bg-surface/60">
                {content}
              </Link>
            ) : (
              <div className="flex gap-3">{content}</div>
            )}
          </motion.li>
        );
      })}
    </motion.ol>
  );
}

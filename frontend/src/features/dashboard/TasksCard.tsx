import { AnimatePresence, motion } from "framer-motion";
import { CalendarClock, Check, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Card, CardHeader, EmptyState } from "../../components/ui";
import { useToast } from "../../context/Toast";
import { api } from "../../lib/api";
import type { Task } from "../../lib/types";
import { cn } from "../../lib/utils";

function dueLabel(due: string | null) {
  if (!due) return null;
  const days = Math.round((new Date(due).getTime() - new Date(new Date().toDateString()).getTime()) / 86_400_000);
  if (days < 0) return { text: `en retard de ${-days} j`, tone: "text-danger" };
  if (days === 0) return { text: "aujourd'hui", tone: "text-warn" };
  if (days <= 3) return { text: `dans ${days} j`, tone: "text-warn" };
  return { text: new Date(due).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }), tone: "text-faint" };
}

/** Prochaines tâches et échéances saisies par l'étudiant (persistées en base). */
export function TasksCard({ tasks, onChange }: { tasks: Task[]; onChange: () => void }) {
  const notify = useToast();
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await api.post("/api/tasks", { title, dueDate: dueDate || null });
      setTitle("");
      setDueDate("");
      onChange();
    } catch (err) {
      notify("error", "Tâche non enregistrée", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const complete = async (task: Task) => {
    await api.patch(`/api/tasks/${task.id}`, { done: true });
    notify("success", "Tâche terminée", task.title);
    onChange();
  };

  const remove = async (task: Task) => {
    await api.del(`/api/tasks/${task.id}`);
    onChange();
  };

  return (
    <Card className="flex flex-col">
      <CardHeader title="Tâches & échéances" icon={CalendarClock} />
      <form onSubmit={add} className="flex gap-2 border-b border-line-soft px-4 py-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nouvelle tâche…"
          className="input h-8 py-1"
          maxLength={200}
          aria-label="Titre de la tâche"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="input h-8 w-36 py-1 [color-scheme:dark]"
          aria-label="Échéance"
        />
        <button
          disabled={saving || !title.trim()}
          className="grid size-8 shrink-0 place-items-center rounded-[3px] bg-accent text-on-accent transition-transform active:scale-95 disabled:opacity-40"
          aria-label="Ajouter la tâche"
        >
          <Plus className="size-4" />
        </button>
      </form>
      {tasks.length === 0 ? (
        <EmptyState icon={CalendarClock} title="Aucune tâche en attente" description="Ajoutez vos rendus et échéances de cours." />
      ) : (
        <ul className="divide-y divide-line-soft">
          <AnimatePresence initial={false}>
            {tasks.map((task) => {
              const due = dueLabel(task.dueDate);
              return (
                <motion.li
                  key={task.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="group flex items-center gap-3 px-4 py-2.5"
                >
                  <button
                    onClick={() => complete(task)}
                    className="grid size-4 shrink-0 place-items-center rounded-[2px] border border-line transition-colors hover:border-accent hover:bg-accent/10"
                    aria-label={`Marquer « ${task.title} » comme terminée`}
                  >
                    <Check className="size-3 text-accent opacity-0 group-hover:opacity-60" />
                  </button>
                  <span className="min-w-0 flex-1 truncate text-sm">{task.title}</span>
                  {due && <span className={cn("shrink-0 text-xs", due.tone)}>{due.text}</span>}
                  <button
                    onClick={() => remove(task)}
                    className="shrink-0 text-faint opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                    aria-label="Supprimer la tâche"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </Card>
  );
}

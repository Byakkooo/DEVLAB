import { Eye, NotebookPen, PenLine } from "lucide-react";
import { useState } from "react";
import { Markdown } from "../../../components/Markdown";
import { Card, Skeleton } from "../../../components/ui";
import { api } from "../../../lib/api";
import type { ExerciseDetail } from "../../../lib/types";
import { useApi } from "../../../lib/useApi";
import { cn } from "../../../lib/utils";
import { SaveIndicator, useAutosave } from "../useAutosave";

type Docs = Record<string, { content: string; updatedAt: string }>;

const PLACEHOLDERS: Record<string, string> = {
  fonctionnement: "Comment marche votre solution, étape par étape ?",
  choix: "Pourquoi ces choix (bibliothèque, structure, format de réponse) ?",
  commandes: "pip install requests\nflask --app app run --debug",
  problemes: "Notez les vraies erreurs rencontrées (message exact si possible).",
  solutions: "Comment les avez-vous résolues ? Qu'avez-vous appris ?",
  notes: "Notes libres…",
  ia: "Avez-vous utilisé une IA ? Pour quoi ? Qu'avez-vous vérifié ? (pensez aussi au journal IA)",
};

export function DocumentationTab({ exercise }: { exercise: ExerciseDetail }) {
  const { data, loading } = useApi<Docs>(`/api/exercises/${exercise.slug}/docs`);
  if (loading || !data)
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {exercise.docSections.map((s) => (
          <Skeleton key={s.key} className="h-40" />
        ))}
      </div>
    );
  return (
    <div>
      <p className="mb-4 flex items-center gap-2 text-sm text-muted">
        <NotebookPen className="size-4" /> Votre documentation personnelle, en Markdown. Sauvegarde automatique — elle
        vous servira pour le README et la soutenance.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {exercise.docSections.map((section) => (
          <DocSection
            key={section.key}
            slug={exercise.slug}
            sectionKey={section.key}
            label={section.label}
            initial={data[section.key]?.content ?? ""}
          />
        ))}
      </div>
    </div>
  );
}

function DocSection({ slug, sectionKey, label, initial }: { slug: string; sectionKey: string; label: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [preview, setPreview] = useState(false);
  const state = useAutosave(value, (content) => api.put(`/api/exercises/${slug}/docs/${sectionKey}`, { content }));

  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex items-center gap-3">
          <SaveIndicator state={state} />
          <button
            onClick={() => setPreview(!preview)}
            className="flex items-center gap-1 text-xs text-muted hover:text-fg"
            aria-label={preview ? "Modifier" : "Prévisualiser"}
          >
            {preview ? <PenLine className="size-3.5" /> : <Eye className="size-3.5" />}
            {preview ? "Éditer" : "Aperçu"}
          </button>
        </div>
      </div>
      {preview ? (
        <div className="min-h-32 px-4 py-3">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-sm text-faint">Rien à afficher.</p>}
        </div>
      ) : (
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={PLACEHOLDERS[sectionKey]}
          className={cn(
            "min-h-32 flex-1 resize-y bg-transparent px-4 py-3 text-sm leading-relaxed outline-none placeholder:text-faint",
            sectionKey === "commandes" && "font-mono text-[13px]",
          )}
        />
      )}
    </Card>
  );
}

import { Download, FileCode, GitCompare, RotateCcw, Save, Terminal } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Button, Card, Skeleton } from "../../../components/ui";
import { useToast } from "../../../context/Toast";
import { api, downloadText } from "../../../lib/api";
import { useApi } from "../../../lib/useApi";
import { cn } from "../../../lib/utils";

const CodeEditor = lazy(() => import("../../../components/CodeEditor"));

type File = { filename: string; language: string; content: string; modified: boolean; starter: string };

/**
 * Fichiers de l'exercice dans un éditeur Monaco. Le code n'est JAMAIS exécuté par DEVLAB
 * (aucun exec/eval côté serveur) : on l'exporte et on le lance sur sa propre machine.
 */
export function CodeFiles({ slug }: { slug: string }) {
  const notify = useToast();
  const { data, reload } = useApi<File[]>(`/api/exercises/${slug}/files`);
  const [active, setActive] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [compare, setCompare] = useState(false);
  const [saving, setSaving] = useState(false);

  const file = data?.[active];
  const current = file ? (drafts[file.filename] ?? file.content) : "";
  const dirty = file ? drafts[file.filename] !== undefined && drafts[file.filename] !== file.content : false;

  const save = useCallback(async () => {
    if (!file || !dirty) return;
    setSaving(true);
    try {
      await api.put(`/api/exercises/${slug}/files/${file.filename}`, { content: current, language: file.language });
      await reload();
      setDrafts((d) => {
        const { [file.filename]: _, ...rest } = d;
        return rest;
      });
      notify("success", `${file.filename} enregistré`);
    } catch (err) {
      notify("error", "Enregistrement impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  }, [file, dirty, current, slug, reload, notify]);

  // Ctrl+S : enregistrer le fichier actif
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [save]);

  const reset = async () => {
    if (!file) return;
    if (!window.confirm(`Revenir au squelette d'origine de ${file.filename} ? Vos modifications seront perdues.`)) return;
    await api.del(`/api/exercises/${slug}/files/${file.filename}`);
    setDrafts((d) => {
      const { [file.filename]: _, ...rest } = d;
      return rest;
    });
    await reload();
  };

  if (!data) return <Skeleton className="h-96" />;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/60 pr-2">
        <div className="flex overflow-x-auto">
          {data.map((f, i) => {
            const fileDirty = drafts[f.filename] !== undefined && drafts[f.filename] !== f.content;
            return (
              <button
                key={f.filename}
                onClick={() => setActive(i)}
                className={cn(
                  "flex items-center gap-2 border-r border-line px-4 py-2.5 font-mono text-xs transition-colors",
                  i === active ? "bg-base text-fg" : "text-muted hover:text-fg",
                )}
              >
                <FileCode className="size-3.5 text-info" />
                {f.filename}
                {fileDirty && <span className="size-1.5 rounded-full bg-warn" title="Non enregistré" />}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1 py-1.5">
          <Button size="sm" variant="ghost" icon={GitCompare} onClick={() => setCompare(!compare)} className={cn(compare && "text-info")}>
            Comparer au squelette
          </Button>
          <Button size="sm" variant="ghost" icon={RotateCcw} onClick={reset} disabled={!file?.modified}>
            Réinitialiser
          </Button>
          <Button size="sm" variant="ghost" icon={Download} onClick={() => file && downloadText(file.filename.split("/").pop()!, current)}>
            Exporter
          </Button>
          <Button size="sm" variant="primary" icon={Save} loading={saving} disabled={!dirty} onClick={save}>
            Enregistrer
          </Button>
        </div>
      </div>
      <div className="h-[420px] bg-base">
        <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
          {file && (
            <CodeEditor
              key={`${file.filename}-${compare}`}
              value={current}
              language={file.language}
              onChange={(value) => setDrafts((d) => ({ ...d, [file.filename]: value }))}
              original={compare ? file.starter : undefined}
            />
          )}
        </Suspense>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line bg-surface/60 px-4 py-2 font-mono text-[11px] text-faint">
        <span className="flex items-center gap-1.5">
          <Terminal className="size-3.5" /> Lancer chez vous :
        </span>
        <code className="text-muted">python -m venv venv</code>
        <code className="text-muted">venv\Scripts\activate</code>
        <code className="text-muted">pip install flask requests</code>
        <code className="text-muted">flask --app app run --debug</code>
        <span className="ml-auto">Ctrl+S pour enregistrer</span>
      </div>
    </Card>
  );
}

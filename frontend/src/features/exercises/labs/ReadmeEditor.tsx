import { Download, Eye, FileText, ListPlus, PenLine } from "lucide-react";
import { useMemo, useState } from "react";
import { Markdown } from "../../../components/Markdown";
import { Button, Card, Skeleton } from "../../../components/ui";
import { useToast } from "../../../context/Toast";
import { api, downloadText } from "../../../lib/api";
import { useApi } from "../../../lib/useApi";
import { cn } from "../../../lib/utils";
import { SaveIndicator, useAutosave } from "../useAutosave";

type Docs = Record<string, { content: string }>;
type Introspection = { routes: { path: string; methods: string[]; doc: string }[] };

const SECTIONS = [
  { key: "presentation", label: "Présentation du projet", hint: "Qu'est-ce que c'est ? Pour qui ? Ce que fait le projet en 2-3 phrases." },
  { key: "installation", label: "Installation", hint: "Commandes exactes : cloner, créer le venv, installer requirements.txt." },
  { key: "lancement", label: "Lancement", hint: "Commande pour démarrer, URL à ouvrir." },
  { key: "fonctionnement", label: "Fonctionnement", hint: "Le trajet d'une requête, les fichiers principaux." },
  { key: "endpoints", label: "Endpoints", hint: "Tableau : méthode, chemin, description, exemple de réponse." },
  { key: "dependances", label: "Dépendances", hint: "Bibliothèques utilisées et leur rôle." },
  { key: "difficultes", label: "Difficultés rencontrées", hint: "Uniquement les vraies difficultés (voir onglet Documentation de chaque exercice)." },
  { key: "solutions", label: "Solutions apportées", hint: "Comment vous les avez résolues." },
  { key: "ameliorations", label: "Améliorations possibles", hint: "Ce que vous feriez avec plus de temps." },
] as const;

/** Lab exercice 4 : rédaction section par section + prévisualisation + export README.md. */
export function ReadmeEditor() {
  const { data, loading } = useApi<Docs>("/api/exercises/readme/docs");
  if (loading || !data) return <Skeleton className="h-[600px]" />;
  const initial = Object.fromEntries(SECTIONS.map((s) => [s.key, data[`readme:${s.key}`]?.content ?? ""]));
  return <Editor initial={initial} />;
}

function Editor({ initial }: { initial: Record<string, string> }) {
  const notify = useToast();
  const [title, setTitle] = useState(() => localStorage.getItem("devlab.readmeTitle") ?? "Mon portfolio");
  const [values, setValues] = useState(initial);
  const [active, setActive] = useState<string>(SECTIONS[0].key);
  const [mode, setMode] = useState<"split" | "preview">("split");

  const markdown = useMemo(() => {
    const parts = [`# ${title}\n`];
    for (const section of SECTIONS) {
      const content = values[section.key]?.trim();
      if (content) parts.push(`## ${section.label}\n\n${content}\n`);
    }
    return parts.join("\n");
  }, [title, values]);

  const filled = SECTIONS.filter((s) => values[s.key]?.trim()).length;
  const section = SECTIONS.find((s) => s.key === active)!;

  const insertRoutes = async () => {
    const intro = await api.get<Introspection>("/api/exercises/flask-routes/introspection");
    const table = [
      "| Méthode | Route | Description |",
      "|---|---|---|",
      ...intro.routes.map((r) => `| ${r.methods.join(", ")} | \`${r.path}\` | ${r.doc} |`),
    ].join("\n");
    setValues((v) => ({ ...v, endpoints: v.endpoints ? `${v.endpoints}\n\n${table}` : table }));
    notify("info", "Routes insérées", "Liste factuelle des routes de référence DEVLAB — adaptez-la à VOS routes.");
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5">
        <FileText className="size-4 text-muted" />
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            localStorage.setItem("devlab.readmeTitle", e.target.value);
          }}
          className="min-w-40 flex-1 bg-transparent font-mono text-sm outline-none"
          aria-label="Titre du README"
        />
        <span className="num text-xs text-faint">{filled}/9 sections</span>
        <Button size="sm" variant="ghost" icon={mode === "split" ? Eye : PenLine} onClick={() => setMode(mode === "split" ? "preview" : "split")}>
          {mode === "split" ? "Aperçu plein écran" : "Éditer"}
        </Button>
        <Button size="sm" variant="primary" icon={Download} onClick={() => downloadText("README.md", markdown, "text/markdown")}>
          Exporter README.md
        </Button>
      </div>

      {mode === "preview" ? (
        <div className="max-h-[680px] overflow-y-auto px-8 py-6">
          <Markdown>{markdown}</Markdown>
        </div>
      ) : (
        <div className="grid min-h-[560px] lg:grid-cols-[210px_1fr_1fr]">
          <ul className="border-r border-line-soft p-2">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <button
                  onClick={() => setActive(s.key)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors",
                    s.key === active ? "bg-card text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  <span className={cn("size-1.5 shrink-0 rounded-full", values[s.key]?.trim() ? "bg-accent" : "bg-line")} />
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
          <SectionEditor
            key={active}
            sectionKey={section.key}
            label={section.label}
            hint={section.hint}
            value={values[active] ?? ""}
            onChange={(value) => setValues((v) => ({ ...v, [active]: value }))}
            extra={
              active === "endpoints" && (
                <Button size="sm" variant="ghost" icon={ListPlus} onClick={insertRoutes}>
                  Insérer les routes détectées
                </Button>
              )
            }
          />
          <div className="max-h-[620px] overflow-y-auto border-l border-line-soft bg-surface/30 px-6 py-4">
            <p className="label-xs mb-3">Prévisualisation</p>
            <Markdown>{markdown}</Markdown>
          </div>
        </div>
      )}
    </Card>
  );
}

function SectionEditor({
  sectionKey,
  label,
  hint,
  value,
  onChange,
  extra,
}: {
  sectionKey: string;
  label: string;
  hint: string;
  value: string;
  onChange: (value: string) => void;
  extra?: React.ReactNode;
}) {
  const state = useAutosave(value, (content) => api.put(`/api/exercises/readme/docs/readme:${sectionKey}`, { content }));
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line-soft px-4 py-2">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex items-center gap-2">
          {extra}
          <SaveIndicator state={state} />
        </div>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        className="flex-1 resize-none bg-transparent px-4 py-3 font-mono text-[13px] leading-relaxed outline-none placeholder:font-sans placeholder:text-faint"
        aria-label={label}
      />
    </div>
  );
}

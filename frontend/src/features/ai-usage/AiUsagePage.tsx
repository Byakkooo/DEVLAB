import { AnimatePresence, motion } from "framer-motion";
import { Bot, ChevronDown, Download, Pencil, Plus, ShieldAlert, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageHelp } from "../../components/Guidance";
import { Badge, Button, Card, EmptyState, ErrorBox, PageHeader, Skeleton } from "../../components/ui";
import { useToast } from "../../context/Toast";
import { api, downloadUrl } from "../../lib/api";
import type { AiLog } from "../../lib/types";
import { useApi } from "../../lib/useApi";
import { cn, formatDate } from "../../lib/utils";

const FIELDS: { key: keyof AiLog; label: string; required?: boolean; long?: boolean; placeholder: string }[] = [
  { key: "tool", label: "IA utilisée", required: true, placeholder: "ChatGPT, Copilot, Mistral…" },
  { key: "exercise", label: "Exercice concerné", placeholder: "Ex1 CatFacts, README…" },
  { key: "request", label: "Demande effectuée", required: true, long: true, placeholder: "Ce que vous avez demandé, idéalement le prompt exact." },
  { key: "proposal", label: "Proposition de l'IA", long: true, placeholder: "Résumé de la réponse obtenue." },
  { key: "artifact", label: "Code ou document concerné", placeholder: "app.py, route /catfact, README.md…" },
  { key: "modifications", label: "Modifications personnelles", long: true, placeholder: "Ce que vous avez changé, et pourquoi." },
  { key: "verifications", label: "Vérifications réalisées", long: true, placeholder: "Documentation consultée, relecture ligne à ligne…" },
  { key: "tests", label: "Tests effectués", long: true, placeholder: "Commandes lancées, résultats observés." },
  { key: "understanding", label: "Ce que j'ai compris", long: true, placeholder: "Expliquez-le avec vos mots, comme devant le jury." },
  { key: "limits", label: "Limites identifiées", long: true, placeholder: "Erreurs de l'IA, points non maîtrisés, risques." },
];

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = (): Partial<AiLog> => ({ date: today() });

export default function AiUsagePage() {
  const notify = useToast();
  const { data, error, loading, reload } = useApi<AiLog[]>("/api/ai-logs");
  const [form, setForm] = useState<Partial<AiLog> | null>(null);
  const [saving, setSaving] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      if (form.id) await api.put(`/api/ai-logs/${form.id}`, form);
      else await api.post("/api/ai-logs", form);
      notify("success", form.id ? "Entrée mise à jour" : "Utilisation de l'IA déclarée");
      setForm(null);
      await reload();
    } catch (err) {
      notify("error", "Enregistrement impossible", err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (log: AiLog) => {
    if (!window.confirm(`Supprimer définitivement l'entrée du ${formatDate(log.date)} (${log.tool}) ?`)) return;
    await api.del(`/api/ai-logs/${log.id}`);
    await reload();
  };

  return (
    <>
      <PageHeader
        eyebrow="Personal"
        title="Utilisation de l'IA"
        description="Journal obligatoire : déclarez et vérifiez chaque production réalisée avec une IA générative. L'objectif est de rester responsable — et capable d'expliquer — votre travail."
        actions={
          <>
            <Button icon={Download} onClick={() => downloadUrl("/api/ai-logs/export?format=md")}>
              Markdown
            </Button>
            <Button icon={Download} onClick={() => downloadUrl("/api/ai-logs/export?format=json")}>
              JSON
            </Button>
            <Button variant="primary" icon={Plus} onClick={() => setForm(emptyForm())}>
              Nouvelle entrée
            </Button>
          </>
        }
      />

      <PageHelp id="ai" title="Quand remplir ce journal ?">
        À chaque fois que vous demandez de l'aide à une IA (ChatGPT, Copilot, Mistral…) pour un exercice. Seuls
        « IA utilisée » et « Demande effectuée » sont obligatoires : le reste peut être complété plus tard. C'est
        demandé par l'école, et c'est très utile pour préparer l'oral.
      </PageHelp>

      <Card className="mb-5 flex items-start gap-3 border-violet/30 bg-violet/5 p-4">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-violet" />
        <p className="text-sm text-fg/90">
          Règle d'or : si vous ne pouvez pas expliquer une ligne de code produite par une IA, elle n'a pas sa place dans
          votre rendu. Utilisez les champs « Vérifications », « Tests » et « Ce que j'ai compris » comme une auto-évaluation
          honnête.
        </p>
      </Card>

      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mb-5 overflow-hidden">
            <Card>
              <form onSubmit={submit} className="p-5">
                <div className="mb-4 flex items-center justify-between">
                  <p className="font-medium">{form.id ? "Modifier l'entrée" : "Nouvelle déclaration"}</p>
                  <button type="button" onClick={() => setForm(null)} className="text-faint hover:text-fg" aria-label="Fermer">
                    <X className="size-4" />
                  </button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="label-xs">Date *</span>
                    <input
                      type="date"
                      required
                      value={form.date ?? today()}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                      className="input mt-1 [color-scheme:dark]"
                    />
                  </label>
                  {FIELDS.map((field) => (
                    <label key={field.key} className={cn("block", field.long && "md:col-span-2")}>
                      <span className="label-xs">
                        {field.label}
                        {field.required && " *"}
                      </span>
                      {field.long ? (
                        <textarea
                          required={field.required}
                          value={String(form[field.key] ?? "")}
                          onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="input mt-1 min-h-20 resize-y"
                        />
                      ) : (
                        <input
                          required={field.required}
                          value={String(form[field.key] ?? "")}
                          onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="input mt-1"
                        />
                      )}
                    </label>
                  ))}
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <Button type="button" variant="ghost" onClick={() => setForm(null)}>
                    Annuler
                  </Button>
                  <Button type="submit" variant="primary" loading={saving}>
                    Enregistrer
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading && !data && <Skeleton className="h-40" />}
      {data && data.length === 0 && !form && (
        <Card>
          <EmptyState
            icon={Bot}
            title="Aucune utilisation déclarée"
            description="Dès que vous utilisez une IA pour un exercice, ajoutez une entrée."
            action={
              <Button variant="primary" icon={Plus} onClick={() => setForm(emptyForm())}>
                Première entrée
              </Button>
            }
          />
        </Card>
      )}
      <div className="space-y-3">
        {data?.map((log) => (
          <Card key={log.id}>
            <button onClick={() => setOpen(open === log.id ? null : log.id)} className="flex w-full items-center gap-3 px-5 py-3 text-left">
              <Bot className="size-4 shrink-0 text-violet" />
              <span className="w-28 shrink-0 text-xs text-muted">{formatDate(log.date)}</span>
              <Badge tone="violet">{log.tool}</Badge>
              {log.exercise && <Badge>{log.exercise}</Badge>}
              <span className="min-w-0 flex-1 truncate text-sm">{log.request}</span>
              <ChevronDown className={cn("size-4 shrink-0 text-faint transition-transform", open === log.id && "rotate-180")} />
            </button>
            <AnimatePresence>
              {open === log.id && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <dl className="grid gap-4 border-t border-line-soft px-5 py-4 md:grid-cols-2">
                    {FIELDS.filter((f) => f.key !== "tool" && f.key !== "exercise" && log[f.key]).map((f) => (
                      <div key={f.key} className={cn(f.long && "md:col-span-2")}>
                        <dt className="label-xs">{f.label}</dt>
                        <dd className="mt-1 whitespace-pre-wrap text-sm text-fg/90">{String(log[f.key])}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex justify-end gap-2 border-t border-line-soft px-5 py-2.5">
                    <Button size="sm" variant="ghost" icon={Pencil} onClick={() => setForm(log)}>
                      Modifier
                    </Button>
                    <Button size="sm" variant="danger" icon={Trash2} onClick={() => remove(log)}>
                      Supprimer
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        ))}
      </div>
    </>
  );
}

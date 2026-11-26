import { Keyboard, Monitor, ShieldCheck, Sparkles } from "lucide-react";
import { Card, CardHeader, Kbd, PageHeader } from "../../components/ui";
import { usePreferences } from "../../context/Preferences";
import { cn } from "../../lib/utils";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-line")}
    >
      <span className={cn("absolute top-0.5 size-4 rounded-full bg-fg transition-all", checked ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

const SHORTCUTS = [
  [["Ctrl", "K"], "Palette de commandes"],
  [["Ctrl", "B"], "Replier / déplier la barre latérale"],
  [["Ctrl", "S"], "Enregistrer le fichier (Workspace)"],
  [["↑", "↓", "Entrée"], "Naviguer dans la palette"],
] as const;

export default function SettingsPage() {
  const { reducedMotion, setReducedMotion, sidebarCollapsed, setSidebarCollapsed } = usePreferences();
  return (
    <>
      <PageHeader eyebrow="Personal" title="Paramètres" description="Préférences d'affichage, enregistrées dans ce navigateur." />
      <div className="grid max-w-4xl gap-5">
        <Card>
          <CardHeader title="Affichage" icon={Monitor} />
          <div className="divide-y divide-line-soft">
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <Sparkles className="size-4 text-muted" /> Réduire les animations
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Désactive transitions et effets de mouvement. Activé par défaut si votre système le demande.
                </p>
              </div>
              <Toggle checked={reducedMotion} onChange={setReducedMotion} label="Réduire les animations" />
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-sm font-medium">Barre latérale repliée</p>
                <p className="mt-0.5 text-xs text-muted">Plus d'espace pour le code et les réponses JSON.</p>
              </div>
              <Toggle checked={sidebarCollapsed} onChange={setSidebarCollapsed} label="Barre latérale repliée" />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Raccourcis clavier" icon={Keyboard} />
          <ul className="divide-y divide-line-soft">
            {SHORTCUTS.map(([keys, label]) => (
              <li key={label} className="flex items-center justify-between px-5 py-2.5 text-sm">
                <span className="text-muted">{label}</span>
                <span className="flex gap-1">
                  {keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Sécurité & données" icon={ShieldCheck} />
          <ul className="space-y-2 p-5 text-sm text-muted">
            <li>· Données stockées localement dans <code className="font-mono text-xs text-fg">backend/data/devlab.db</code> (SQLite, non versionné).</li>
            <li>· Secrets (clés API) uniquement dans <code className="font-mono text-xs text-fg">.env</code>, jamais côté navigateur.</li>
            <li>· Application conçue pour un usage local : ne pas l'exposer sur Internet sans analyse de risques (voir SECURITY.md).</li>
            <li>· Assistant IA intégré : non activé (facultatif, prévu plus tard, clé côté serveur uniquement).</li>
          </ul>
        </Card>
      </div>
    </>
  );
}

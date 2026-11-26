import { Monitor, Moon, Sun } from "lucide-react";
import { usePreferences, type ThemeChoice } from "../context/Preferences";
import { cn } from "../lib/utils";

const OPTIONS: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Papier (clair)", icon: Sun },
  { value: "dark", label: "Nuit (sombre)", icon: Moon },
  { value: "system", label: "Comme le système", icon: Monitor },
];

/** Sélecteur de thème compact : Papier / Nuit / Système. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = usePreferences();
  return (
    <div role="radiogroup" aria-label="Thème" className={cn("flex items-center border border-line p-0.5", className)}>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          role="radio"
          aria-checked={theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            "grid size-7 place-items-center transition-colors",
            theme === value ? "bg-fg text-card" : "text-muted hover:text-fg",
          )}
        >
          <Icon className="size-3.5" aria-hidden />
        </button>
      ))}
    </div>
  );
}

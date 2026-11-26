import { MotionConfig } from "framer-motion";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Niveau d'affichage :
 * - "guided" : interface épurée, aides visibles, vocabulaire expliqué (débutants) ;
 * - "expert" : toutes les rubriques et options, sans aides (élèves à l'aise).
 * Les deux modes donnent accès aux mêmes exercices et aux mêmes outils.
 */
export type Level = "guided" | "expert";
export type ThemeChoice = "light" | "dark" | "system";

type Preferences = {
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
  /** null tant que l'utilisateur n'a pas choisi (affiche l'écran d'accueil). */
  level: Level | null;
  setLevel: (value: Level) => void;
  guided: boolean;
  theme: ThemeChoice;
  setTheme: (value: ThemeChoice) => void;
  /** Thème effectivement affiché (résout « système »). */
  resolvedTheme: "light" | "dark";
};

const PreferencesContext = createContext<Preferences | null>(null);

function stored(key: string, fallback: boolean): boolean {
  const value = localStorage.getItem(key);
  return value === null ? fallback : value === "1";
}

function storedLevel(): Level | null {
  const value = localStorage.getItem("devlab.level");
  return value === "guided" || value === "expert" ? value : null;
}

function storedTheme(): ThemeChoice {
  const value = localStorage.getItem("devlab.theme");
  return value === "light" || value === "dark" ? value : "system";
}

const systemDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [reducedMotion, setReducedMotion] = useState(() => stored("devlab.reducedMotion", systemReduced));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => stored("devlab.sidebarCollapsed", false));
  const [level, setLevel] = useState<Level | null>(storedLevel);
  const [theme, setTheme] = useState<ThemeChoice>(storedTheme);
  const [prefersDark, setPrefersDark] = useState(systemDark);
  const resolvedTheme = theme === "system" ? (prefersDark ? "dark" : "light") : theme;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setPrefersDark(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  // Appliqué pendant le rendu (et non dans un effet) : les composants enfants qui lisent
  // les couleurs du thème (graphiques, éditeur) voient ainsi immédiatement les bonnes valeurs.
  if (document.documentElement.dataset.theme !== resolvedTheme) {
    document.documentElement.dataset.theme = resolvedTheme;
  }
  useEffect(() => {
    localStorage.setItem("devlab.theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("devlab.reducedMotion", reducedMotion ? "1" : "0");
    document.documentElement.classList.toggle("reduce-motion", reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem("devlab.sidebarCollapsed", sidebarCollapsed ? "1" : "0");
  }, [sidebarCollapsed]);

  useEffect(() => {
    if (level) localStorage.setItem("devlab.level", level);
  }, [level]);

  const value = useMemo(
    () => ({
      reducedMotion,
      setReducedMotion,
      sidebarCollapsed,
      setSidebarCollapsed,
      level,
      setLevel,
      guided: level !== "expert",
      theme,
      setTheme,
      resolvedTheme,
    }),
    [reducedMotion, sidebarCollapsed, level, theme, resolvedTheme],
  );

  return (
    <PreferencesContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>{children}</MotionConfig>
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error("usePreferences doit être utilisé dans PreferencesProvider");
  return context;
}

import { MotionConfig } from "framer-motion";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Niveau d'affichage :
 * - "guided" : interface épurée, aides visibles, vocabulaire expliqué (débutants) ;
 * - "expert" : toutes les rubriques et options, sans aides (élèves à l'aise).
 * Les deux modes donnent accès aux mêmes exercices et aux mêmes outils.
 */
export type Level = "guided" | "expert";

type Preferences = {
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
  /** null tant que l'utilisateur n'a pas choisi (affiche l'écran d'accueil). */
  level: Level | null;
  setLevel: (value: Level) => void;
  guided: boolean;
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

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [reducedMotion, setReducedMotion] = useState(() => stored("devlab.reducedMotion", systemReduced));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => stored("devlab.sidebarCollapsed", false));
  const [level, setLevel] = useState<Level | null>(storedLevel);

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
    }),
    [reducedMotion, sidebarCollapsed, level],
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

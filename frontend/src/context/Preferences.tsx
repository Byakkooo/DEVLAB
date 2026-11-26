import { MotionConfig } from "framer-motion";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type Preferences = {
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (value: boolean) => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

function stored(key: string, fallback: boolean): boolean {
  const value = localStorage.getItem(key);
  return value === null ? fallback : value === "1";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [reducedMotion, setReducedMotion] = useState(() => stored("devlab.reducedMotion", systemReduced));
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => stored("devlab.sidebarCollapsed", false));

  useEffect(() => {
    localStorage.setItem("devlab.reducedMotion", reducedMotion ? "1" : "0");
    document.documentElement.classList.toggle("reduce-motion", reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    localStorage.setItem("devlab.sidebarCollapsed", sidebarCollapsed ? "1" : "0");
  }, [sidebarCollapsed]);

  const value = useMemo(
    () => ({ reducedMotion, setReducedMotion, sidebarCollapsed, setSidebarCollapsed }),
    [reducedMotion, sidebarCollapsed],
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

import { useEffect, useRef, useState } from "react";

export type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Sauvegarde automatique avec délai (debounce) : n'enregistre qu'après une pause de frappe,
 * et seulement si le texte a réellement changé depuis la dernière sauvegarde.
 */
export function useAutosave(value: string, save: (value: string) => Promise<unknown>, delay = 800) {
  const [state, setState] = useState<SaveState>("idle");
  const lastSaved = useRef(value);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    if (value === lastSaved.current) return;
    setState("saving");
    const timer = window.setTimeout(() => {
      saveRef
        .current(value)
        .then(() => {
          lastSaved.current = value;
          setState("saved");
        })
        .catch(() => setState("error"));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  // Au démontage (changement d'onglet/section), on enregistre ce qui ne l'a pas encore été.
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(
    () => () => {
      if (valueRef.current !== lastSaved.current) {
        lastSaved.current = valueRef.current;
        void saveRef.current(valueRef.current).catch(() => undefined);
      }
    },
    [],
  );

  return state;
}

export function SaveIndicator({ state }: { state: SaveState }) {
  const text = { idle: "", saving: "Enregistrement…", saved: "Enregistré", error: "Échec de l'enregistrement" }[state];
  const color = { idle: "", saving: "text-faint", saved: "text-accent", error: "text-danger" }[state];
  return <span className={`text-[11px] ${color}`}>{text}</span>;
}

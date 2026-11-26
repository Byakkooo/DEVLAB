import { useMemo } from "react";
import { usePreferences } from "../context/Preferences";

/**
 * Couleurs du thème courant, lues dans les variables CSS de index.css.
 * Utile pour les bibliothèques qui n'acceptent pas var(--…) : Recharts, Monaco, SVG calculés.
 */
export type ThemeColors = Record<
  "base" | "card" | "surface" | "line" | "lineSoft" | "fg" | "muted" | "faint" | "accent" | "signal" | "info" | "violet" | "danger" | "warn",
  string
>;

const VARIABLES: Record<keyof ThemeColors, string> = {
  base: "--color-base",
  card: "--color-card",
  surface: "--color-surface",
  line: "--color-line",
  lineSoft: "--color-line-soft",
  fg: "--color-fg",
  muted: "--color-muted",
  faint: "--color-faint",
  accent: "--color-accent",
  signal: "--color-signal",
  info: "--color-info",
  violet: "--color-violet",
  danger: "--color-danger",
  warn: "--color-warn",
};

export function readThemeColors(): ThemeColors {
  const styles = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    Object.entries(VARIABLES).map(([key, variable]) => [key, styles.getPropertyValue(variable).trim()]),
  ) as ThemeColors;
}

export function useThemeColors(): ThemeColors {
  const { resolvedTheme } = usePreferences();
  // resolvedTheme est une dépendance volontaire : on relit les variables quand le thème change.
  return useMemo(() => readThemeColors(), [resolvedTheme]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Styles communs des infobulles Recharts. */
export const tooltipStyle = (c: ThemeColors) => ({
  background: c.card,
  border: `1px solid ${c.line}`,
  borderRadius: 4,
  fontSize: 12,
  color: c.fg,
});

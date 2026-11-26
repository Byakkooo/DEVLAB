import Editor, { DiffEditor, loader } from "@monaco-editor/react";
import { usePreferences } from "../context/Preferences";
import { readThemeColors } from "../lib/theme";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import JsonWorker from "monaco-editor/language/json/json.worker?worker";
import CssWorker from "monaco-editor/language/css/css.worker?worker";
import HtmlWorker from "monaco-editor/language/html/html.worker?worker";
import TsWorker from "monaco-editor/language/typescript/ts.worker?worker";

/*
 * Monaco est embarqué localement (pas de CDN) : l'éditeur fonctionne hors ligne
 * et aucun script tiers n'est chargé. Ce module est importé paresseusement (lazy).
 */
self.MonacoEnvironment = {
  getWorker(_id: string, label: string) {
    if (label === "json") return new JsonWorker();
    if (["css", "scss", "less"].includes(label)) return new CssWorker();
    if (["html", "handlebars", "razor"].includes(label)) return new HtmlWorker();
    if (["typescript", "javascript"].includes(label)) return new TsWorker();
    return new EditorWorker();
  },
};
loader.config({ monaco });

/** Thème Monaco construit à partir des variables CSS du thème courant (Papier ou Nuit). */
function defineDevlabTheme(dark: boolean): string {
  const c = readThemeColors();
  const hex = (value: string) => value.replace("#", "");
  const name = dark ? "devlab-nuit" : "devlab-papier";
  monaco.editor.defineTheme(name, {
    base: dark ? "vs-dark" : "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: hex(c.faint), fontStyle: "italic" },
      { token: "keyword", foreground: hex(c.violet) },
      { token: "string", foreground: hex(c.accent) },
      { token: "number", foreground: hex(c.signal) },
      { token: "type", foreground: hex(c.info) },
    ],
    colors: {
      "editor.background": c.card,
      "editor.foreground": c.fg,
      "editor.lineHighlightBackground": c.surface,
      "editorLineNumber.foreground": c.line,
      "editorLineNumber.activeForeground": c.muted,
      "editor.selectionBackground": `${c.info}33`,
      "editorIndentGuide.background1": c.lineSoft,
      "editorCursor.foreground": c.signal,
    },
  });
  return name;
}

const OPTIONS = {
  fontFamily: "'JetBrains Mono Variable', monospace",
  fontSize: 13,
  lineHeight: 20,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  padding: { top: 12 },
  smoothScrolling: true,
  tabSize: 4,
  renderLineHighlight: "line" as const,
  automaticLayout: true,
};

export default function CodeEditor({
  value,
  language,
  onChange,
  readOnly,
  height = "100%",
  original,
}: {
  value: string;
  language: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  height?: string;
  /** Si fourni : vue de comparaison (diff) entre `original` et `value`. */
  original?: string;
}) {
  const { resolvedTheme } = usePreferences();
  const themeName = defineDevlabTheme(resolvedTheme === "dark");
  if (original !== undefined) {
    return (
      <DiffEditor
        height={height}
        language={language}
        original={original}
        modified={value}
        theme={themeName}
        options={{ ...OPTIONS, readOnly: true, renderSideBySide: true }}
      />
    );
  }
  return (
    <Editor
      height={height}
      language={language}
      value={value}
      theme={themeName}
      onChange={(v) => onChange?.(v ?? "")}
      options={{ ...OPTIONS, readOnly }}
    />
  );
}

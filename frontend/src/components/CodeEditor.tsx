import Editor, { DiffEditor, loader } from "@monaco-editor/react";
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

monaco.editor.defineTheme("devlab", {
  base: "vs-dark",
  inherit: true,
  rules: [
    { token: "comment", foreground: "64748B", fontStyle: "italic" },
    { token: "keyword", foreground: "A78BFA" },
    { token: "string", foreground: "00E5A0" },
    { token: "number", foreground: "F59E0B" },
  ],
  colors: {
    "editor.background": "#080C14",
    "editor.lineHighlightBackground": "#0F1623",
    "editorLineNumber.foreground": "#3B4A63",
    "editorLineNumber.activeForeground": "#94A3B8",
    "editor.selectionBackground": "#60A5FA33",
    "editorIndentGuide.background1": "#1B2638",
  },
});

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
  if (original !== undefined) {
    return (
      <DiffEditor
        height={height}
        language={language}
        original={original}
        modified={value}
        theme="devlab"
        options={{ ...OPTIONS, readOnly: true, renderSideBySide: true }}
      />
    );
  }
  return (
    <Editor
      height={height}
      language={language}
      value={value}
      theme="devlab"
      onChange={(v) => onChange?.(v ?? "")}
      options={{ ...OPTIONS, readOnly }}
    />
  );
}

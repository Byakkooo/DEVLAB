import { Check, ChevronDown, ChevronRight, Copy } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";

/** Affichage JSON coloré et repliable, sans dépendance externe. */
export function JsonView({ value, className, maxHeight = "max-h-[420px]" }: { value: unknown; className?: string; maxHeight?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(value, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className={cn("group relative rounded-lg border border-line bg-base", className)}>
      <button
        onClick={copy}
        className="absolute right-2 top-2 z-10 rounded-md border border-line bg-surface p-1.5 text-faint opacity-0 transition-opacity hover:text-fg group-hover:opacity-100"
        aria-label="Copier le JSON"
      >
        {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />}
      </button>
      <div className={cn("overflow-auto p-3 font-mono text-[12.5px] leading-relaxed", maxHeight)}>
        <Node value={value} depth={0} />
      </div>
    </div>
  );
}

function Node({ value, depth, name, last = true }: { value: unknown; depth: number; name?: string; last?: boolean }) {
  const [open, setOpen] = useState(depth < 2);
  const key = name !== undefined && <span className="text-info">"{name}"</span>;
  const comma = last ? "" : ",";

  if (value !== null && typeof value === "object") {
    const isArray = Array.isArray(value);
    const entries = isArray ? (value as unknown[]).map((v, i) => [String(i), v] as const) : Object.entries(value);
    const [openChar, closeChar] = isArray ? ["[", "]"] : ["{", "}"];
    return (
      <div>
        <button onClick={() => setOpen(!open)} className="inline-flex items-center text-left hover:text-fg">
          {open ? <ChevronDown className="-ml-4 size-3.5 text-faint" /> : <ChevronRight className="-ml-4 size-3.5 text-faint" />}
          {key}
          {name !== undefined && <span className="text-faint">: </span>}
          <span className="text-muted">{openChar}</span>
          {!open && (
            <span className="text-faint">
              {" "}… {entries.length} {isArray ? "éléments" : "clés"} {closeChar}
              {comma}
            </span>
          )}
        </button>
        {open && (
          <>
            <div className="border-l border-line-soft pl-5">
              {entries.map(([k, v], i) => (
                <Node key={k} name={isArray ? undefined : k} value={v} depth={depth + 1} last={i === entries.length - 1} />
              ))}
            </div>
            <span className="text-muted">
              {closeChar}
              {comma}
            </span>
          </>
        )}
      </div>
    );
  }

  let rendered;
  if (typeof value === "string") rendered = <span className="break-all text-accent">"{value}"</span>;
  else if (typeof value === "number") rendered = <span className="text-warn">{value}</span>;
  else if (typeof value === "boolean") rendered = <span className="text-violet">{String(value)}</span>;
  else rendered = <span className="text-faint">null</span>;

  return (
    <div>
      {key}
      {name !== undefined && <span className="text-faint">: </span>}
      {rendered}
      <span className="text-muted">{comma}</span>
    </div>
  );
}

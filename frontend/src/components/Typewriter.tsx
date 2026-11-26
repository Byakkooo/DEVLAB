import { useEffect, useState } from "react";
import { usePreferences } from "../context/Preferences";

export type TerminalLine = { prompt?: boolean; text: string; tone?: "muted" | "accent" | "info" };

/** Mini-terminal avec effet d'écriture (affichage instantané si animations réduites). */
export function Typewriter({ lines, speed = 18 }: { lines: TerminalLine[]; speed?: number }) {
  const { reducedMotion } = usePreferences();
  const total = lines.reduce((sum, line) => sum + line.text.length, 0);
  const [count, setCount] = useState(reducedMotion ? total : 0);

  useEffect(() => {
    if (reducedMotion) {
      setCount(total);
      return;
    }
    setCount(0);
    const timer = window.setInterval(() => {
      setCount((c) => {
        if (c >= total) {
          window.clearInterval(timer);
          return c;
        }
        return c + 2;
      });
    }, speed);
    return () => window.clearInterval(timer);
  }, [total, speed, reducedMotion, lines]);

  let remaining = count;
  return (
    <div className="rounded-lg border border-line bg-base p-3.5 font-mono text-[12.5px] leading-relaxed">
      <div className="mb-2.5 flex gap-1.5">
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
        <span className="size-2.5 rounded-full bg-line" />
      </div>
      {lines.map((line, i) => {
        const visible = line.text.slice(0, Math.max(0, remaining));
        remaining -= line.text.length;
        if (!visible && i > 0 && remaining < 0) return null;
        const tone = { muted: "text-muted", accent: "text-accent", info: "text-info" }[line.tone ?? "muted"];
        return (
          <div key={i} className="whitespace-pre-wrap">
            {line.prompt && <span className="select-none text-accent">$ </span>}
            <span className={line.prompt ? "text-fg" : tone}>{visible}</span>
            {remaining < 0 && remaining > -line.text.length - 1 && <span className="caret ml-px inline-block h-3.5 w-1.5 translate-y-0.5 bg-accent" />}
          </div>
        );
      })}
      {count >= total && <span className="caret inline-block h-3.5 w-1.5 translate-y-0.5 bg-accent" />}
    </div>
  );
}

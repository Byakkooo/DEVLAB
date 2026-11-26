import { Plus, Trash2 } from "lucide-react";
import type { KeyValue } from "../../lib/types";

export function KeyValueEditor({
  items,
  onChange,
  keyPlaceholder = "clé",
  valuePlaceholder = "valeur",
}: {
  items: KeyValue[];
  onChange: (items: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}) {
  const update = (index: number, patch: Partial<KeyValue>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <div className="space-y-1.5">
      {items.map((item, index) => (
        <div key={index} className="group flex items-center gap-2">
          <input
            type="checkbox"
            checked={item.enabled}
            onChange={(e) => update(index, { enabled: e.target.checked })}
            className="size-3.5 accent-[var(--color-accent)]"
            aria-label="Activer"
          />
          <input
            value={item.key}
            onChange={(e) => update(index, { key: e.target.value })}
            placeholder={keyPlaceholder}
            className="input h-8 py-1 font-mono text-xs"
          />
          <input
            value={item.value}
            onChange={(e) => update(index, { value: e.target.value })}
            placeholder={valuePlaceholder}
            className="input h-8 py-1 font-mono text-xs"
          />
          <button
            onClick={() => onChange(items.filter((_, i) => i !== index))}
            className="text-faint opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
            aria-label="Supprimer la ligne"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, { key: "", value: "", enabled: true }])}
        className="flex items-center gap-1.5 rounded-md px-1 py-1 text-xs text-muted hover:text-fg"
      >
        <Plus className="size-3.5" /> Ajouter
      </button>
    </div>
  );
}

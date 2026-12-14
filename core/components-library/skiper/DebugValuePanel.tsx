import { useEffect, useState } from "react";
import { Bug, ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type DebugValuePanelProps = { values: Record<string, unknown>; title?: string; defaultOpen?: boolean; className?: string };

function format(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "object") {
    const maybeMotion = value as { get?: () => unknown };
    if (typeof maybeMotion.get === "function") return String(maybeMotion.get());
    try { return JSON.stringify(value); } catch { return String(value); }
  }
  return String(value);
}

/** Dev-only overlay that pretty-prints live values (motion values included) without console noise. */
export function DebugValuePanel({ values, title = "Debug", defaultOpen = true, className }: DebugValuePanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [, setTick] = useState(0);
  useEffect(() => {
    const hasMotion = Object.values(values).some((v) => v !== null && typeof v === "object" && typeof (v as { get?: unknown }).get === "function");
    if (!hasMotion) return;
    let raf = 0;
    const loop = () => { setTick((t) => t + 1); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [values]);
  return (
    <aside aria-label={title} className={cn("fixed bottom-4 right-4 z-50 w-64 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card/95 font-mono text-xs text-foreground backdrop-blur-[var(--surface-blur)]", className)}
      style={{ boxShadow: "var(--shadow-lg)" }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-sans text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Bug aria-hidden className="h-4 w-4 text-muted-foreground" />{title}
        <ChevronDown aria-hidden className={cn("ml-auto h-4 w-4 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none", open && "rotate-180")} />
      </button>
      {open && (
        <dl className="max-h-64 overflow-y-auto border-t border-border px-3.5 py-2.5">
          {Object.entries(values).map(([key, value]) => (
            <div key={key} className="flex items-baseline justify-between gap-3 py-1">
              <dt className="shrink-0 text-muted-foreground">{key}</dt>
              <dd className="min-w-0 truncate text-right tabular-nums">{format(value)}</dd>
            </div>
          ))}
          {Object.keys(values).length === 0 && <p className="py-2 text-muted-foreground">No values passed.</p>}
        </dl>
      )}
    </aside>
  );
}
export default DebugValuePanel;

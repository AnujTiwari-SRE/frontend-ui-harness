// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type MacTerminalItem = { label: string; detail?: string; meta?: string; href?: string };
export type MacTerminalProps = {
  heading: string;
  description?: string;
  items: MacTerminalItem[];
  className?: string;
};
/** Terminal window with runnable command trace. */
export function MacTerminal({ heading, description, items, className }: MacTerminalProps) {
  const [run, setRun] = useState(0);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted px-4 py-2">
        <p className="font-mono text-xs text-muted-foreground">{heading}</p>
        <button type="button" onClick={() => setRun((r) => Math.min(items.length, r + 1))} className="min-h-11 rounded-md px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Run next</button>
      </div>
      <ol className="space-y-1 bg-surface p-4 font-mono text-sm" aria-live="polite">
        {items.slice(0, run).map((it) => (<li key={it.label} className="break-words">
          <span className="text-primary">$</span> <span className="text-foreground">{it.label}</span>
          {it.detail ? <span className="block text-muted-foreground">{it.detail}</span> : null}</li>))}
        {run === 0 ? <li className="text-muted-foreground">Ready. Run the first command.</li> : null}
      </ol></div>
  </div>);
}
export default MacTerminal;

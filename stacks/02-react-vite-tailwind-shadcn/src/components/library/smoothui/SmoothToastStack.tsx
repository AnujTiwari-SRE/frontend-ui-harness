// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type SmoothToastStackItem = { id: string; title: string; detail?: string };
export type SmoothToastStackProps = { items: SmoothToastStackItem[]; className?: string };
/** Dismissible status toasts with live region. */
export function SmoothToastStack({ items, className }: SmoothToastStackProps) {
  const [gone, setGone] = useState<string[]>([]);
  const shown = items.filter((i) => !gone.includes(i.id));
  return (<div aria-live="polite" className={cn("space-y-3", className)}>
    {shown.map((i) => (<div key={i.id} role="status" className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div><p className="font-medium text-foreground">{i.title}</p>
      {i.detail ? <p className="mt-1 text-sm text-muted-foreground">{i.detail}</p> : null}</div>
      <button type="button" aria-label={`Dismiss ${i.title}`} onClick={() => setGone([...gone, i.id])}
        className="min-h-11 min-w-11 rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">×</button>
    </div>))}</div>);
}
export default SmoothToastStack;

// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type FloatingDisclosureItem = { label: string; detail?: string; meta?: string; href?: string };
export type FloatingDisclosureProps = {
  heading: string;
  description?: string;
  items: FloatingDisclosureItem[];
  triggerLabel?: string;
  className?: string;
};
/** Floating panel disclosing details without leaving the page. */
export function FloatingDisclosure({ heading, description, items, triggerLabel = "View details", className }: FloatingDisclosureProps) {
  const [open, setOpen] = useState(false); const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{triggerLabel}</button>
    {open ? <div className="fixed inset-0 z-20 bg-foreground/40" role="presentation" onClick={() => setOpen(false)}>
      <aside role="dialog" aria-modal="true" aria-labelledby={`${base}-title`}
        className="absolute bottom-0 right-0 top-0 w-full max-w-sm overflow-y-auto border-l border-border bg-card p-6 shadow-md"
        onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
        <div className="flex items-start justify-between gap-4">
          <h3 id={`${base}-title`} className="text-lg font-semibold text-foreground">{heading}</h3>
          <button type="button" autoFocus aria-label="Close panel" onClick={() => setOpen(false)}
            className="min-h-11 min-w-11 rounded-md text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">×</button></div>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        <ul className="mt-4 divide-y divide-border">{items.map((it) => (<li key={it.label} className="py-3">
          <p className="font-medium text-foreground">{it.label}</p>
          {it.detail ? <p className="text-sm text-muted-foreground">{it.detail}</p> : null}</li>))}</ul>
      </aside></div> : null}
  </div>);
}
export default FloatingDisclosure;

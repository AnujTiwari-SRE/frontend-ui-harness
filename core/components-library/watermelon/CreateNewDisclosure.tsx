// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type CreateNewDisclosureItem = { label: string; detail?: string; meta?: string; href?: string };
export type CreateNewDisclosureProps = {
  heading: string;
  description?: string;
  items: CreateNewDisclosureItem[];
  triggerLabel?: string;
  className?: string;
};
/** Create menu disclosing the kinds of things you can start. */
export function CreateNewDisclosure({ heading, description, items, triggerLabel = "Create new", className }: CreateNewDisclosureProps) {
  const [open, setOpen] = useState(false); const [picked, setPicked] = useState(""); const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="relative mt-4 inline-block">
      <button type="button" id={`${base}-trigger`} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{triggerLabel} <span aria-hidden>▾</span></button>
      {open ? <ul role="menu" aria-labelledby={`${base}-trigger`} className="absolute left-0 z-10 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-card p-1 shadow-md">
        {items.map((it) => (<li key={it.label} role="none"><button type="button" role="menuitem"
          onClick={() => { setPicked(it.label); setOpen(false); }}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span>{it.label}{it.detail ? <span className="block text-xs text-muted-foreground">{it.detail}</span> : null}</span>
          {it.meta ? <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{it.meta}</kbd> : null}
        </button></li>))}
      </ul> : null}
    </div>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{picked ? `${picked} selected` : ""}</p>
  </div>);
}
export default CreateNewDisclosure;

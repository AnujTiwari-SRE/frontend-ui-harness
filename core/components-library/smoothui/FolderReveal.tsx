// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type FolderRevealItem = { label: string; detail?: string; meta?: string; href?: string };
export type FolderRevealProps = {
  heading: string;
  description?: string;
  items: FolderRevealItem[];
  className?: string;
};
/** Folder contents revealed on expand. */
export function FolderReveal({ heading, description, items, className }: FolderRevealProps) {
  const [open, setOpen] = useState<string[]>(items[0] ? [items[0].label] : []);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <ul className="mt-4 space-y-1" role="tree" aria-label={heading}>
      {items.map((it) => { const expanded = open.includes(it.label); const children = (it.detail ?? "").split(",").map((s) => s.trim()).filter(Boolean);
        return (<li key={it.label} role="treeitem" aria-expanded={children.length ? expanded : undefined}>
          <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? open.filter((o) => o !== it.label) : [...open, it.label])}
            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span aria-hidden className={cn("transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-90")}>▸</span>{it.label}
            {it.meta ? <span className="ml-auto text-xs tabular-nums text-muted-foreground">{it.meta}</span> : null}</button>
          {expanded && children.length ? <ul className="ml-6 border-l border-border pl-3">
            {children.map((child) => (<li key={child} className="flex min-h-11 items-center px-2 text-sm text-muted-foreground">{child}</li>))}
          </ul> : null}
        </li>); })}
    </ul>
  </div>);
}
export default FolderReveal;

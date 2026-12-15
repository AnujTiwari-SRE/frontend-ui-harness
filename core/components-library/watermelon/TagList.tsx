// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type TagListItem = { label: string; detail?: string; meta?: string; href?: string };
export type TagListProps = {
  heading: string;
  description?: string;
  items: TagListItem[];
  onRemove?: (label: string) => void;
  className?: string;
};
/** Removable tag list with tone variants. */
export function TagList({ heading, description, items, onRemove, className }: TagListProps) {
  const [gone, setGone] = useState<string[]>([]);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <ul className="mt-4 flex flex-wrap gap-2" aria-label={heading}>
      {items.filter((i) => !gone.includes(i.label)).map((it) => (<li key={it.label}
        className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium",
        it.meta === "primary" ? "border-primary-border bg-primary-subtle text-foreground"
        : it.meta === "warning" ? "border-warning-border bg-warning-subtle text-foreground"
        : "border-border bg-muted text-foreground")}>
        {it.label}
        <button type="button" aria-label={`Remove ${it.label}`} onClick={() => { setGone([...gone, it.label]); onRemove?.(it.label); }}
          className="min-h-11 min-w-11 rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">×</button>
      </li>))}
    </ul>
  </div>);
}
export default TagList;

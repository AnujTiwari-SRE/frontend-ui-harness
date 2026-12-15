// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type ScrollAreaPanelItem = { label: string; detail?: string; meta?: string; href?: string };
export type ScrollAreaPanelProps = {
  heading: string;
  description?: string;
  items: ScrollAreaPanelItem[];
  className?: string;
};
/** Scrollable region with keyboard access. */
export function ScrollAreaPanel({ heading, description, items, className }: ScrollAreaPanelProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div tabIndex={0} role="region" aria-label={heading}
      className="mt-4 max-h-72 overflow-y-auto rounded-xl border border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <ul className="divide-y divide-border">{items.map((it) => (<li key={it.label} className="px-4 py-3">
        <p className="font-medium text-foreground">{it.label}</p>
        {it.detail ? <p className="text-sm text-muted-foreground">{it.detail}</p> : null}</li>))}</ul>
    </div>
  </div>);
}
export default ScrollAreaPanel;

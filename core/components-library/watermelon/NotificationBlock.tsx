// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type NotificationBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type NotificationBlockProps = {
  heading: string;
  description?: string;
  items: NotificationBlockItem[];
  variant?: "list" | "stack" | "banner";
  className?: string;
};
/** Notification centre list with dismissible updates. */
export function NotificationBlock({ heading, description, items, variant, className }: NotificationBlockProps) {
  const [gone, setGone] = useState<string[]>([]);
  const shown = items.filter((i) => !gone.includes(i.label));
  return (<div data-variant={variant} className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div aria-live="polite" className="mt-4 space-y-3">
      {shown.length ? shown.map((it) => (<div key={it.label} role="status" className="flex items-start justify-between gap-4 rounded-xl border border-border bg-background p-4 shadow-sm">
        <div><p className="font-medium text-foreground">{it.label}</p>{it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</div>
        <button type="button" aria-label={`Dismiss ${it.label}`} onClick={() => setGone([...gone, it.label])}
          className="min-h-11 min-w-11 rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">×</button>
      </div>)) : <p className="text-sm text-muted-foreground">Nothing new.</p>}
    </div>
  </div>);
}
export default NotificationBlock;

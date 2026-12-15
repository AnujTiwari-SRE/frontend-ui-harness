// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type AlertVariantsItem = { label: string; detail?: string; meta?: string; href?: string };
export type AlertVariantsProps = {
  heading: string;
  description?: string;
  items: AlertVariantsItem[];
  className?: string;
};
/** Inline alerts in success, warning and error tones. */
export function AlertVariants({ heading, description, items, className }: AlertVariantsProps) {
  const [gone, setGone] = useState<string[]>([]);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 space-y-3">
      {items.filter((i) => !gone.includes(i.label)).map((it) => (<div key={it.label} role={it.meta === "error" ? "alert" : "status"}
        className={cn("flex items-start justify-between gap-4 rounded-xl border p-4",
        it.meta === "error" ? "border-destructive bg-background" : it.meta === "warning" ? "border-warning-border bg-warning-subtle" : "border-success-border bg-success-subtle")}>
        <div><p className="font-medium text-foreground">{it.label}</p>
        {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</div>
        <button type="button" aria-label={`Dismiss ${it.label}`} onClick={() => setGone([...gone, it.label])}
          className="min-h-11 min-w-11 rounded-md text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">×</button>
      </div>))}
    </div>
  </div>);
}
export default AlertVariants;

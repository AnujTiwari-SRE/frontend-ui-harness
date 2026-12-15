// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type CreditUsageCardItem = { label: string; value: number; detail?: string; meta?: string };
export type CreditUsageCardProps = {
  heading: string;
  description?: string;
  items: CreditUsageCardItem[];
  className?: string;
};
/** Usage meter showing consumed credits against the plan allowance. */
export function CreditUsageCard({ heading, description, items, className }: CreditUsageCardProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <ul className="mt-4 space-y-4">
      {items.map((it) => { const pct = Math.min(100, Math.max(0, it.value)); return (<li key={it.label}>
        <div className="flex items-center justify-between gap-4 text-sm"><span className="font-medium text-foreground">{it.label}</span>
        <span className="tabular-nums text-muted-foreground">{it.meta ?? `${pct}%`}</span></div>
        <div role="progressbar" aria-label={it.label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `scaleX(${pct / 100})` }} /></div>
        {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</li>); })}
    </ul>
  </div>);
}
export default CreditUsageCard;

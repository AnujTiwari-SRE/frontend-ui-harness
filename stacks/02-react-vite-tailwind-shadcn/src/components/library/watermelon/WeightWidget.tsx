// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type WeightWidgetItem = { label: string; value: number };
export type WeightWidgetProps = {
  heading: string;
  description?: string;
  items: WeightWidgetItem[];
  unit?: string;
  className?: string;
};
/** Weight trend bars with weekly values. */
export function WeightWidget({ heading, description, items, unit = "", className }: WeightWidgetProps) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-6 flex h-48 items-end gap-2" role="img"
      aria-label={items.map((i) => `${i.label} ${i.value}${unit}`).join(", ")}>
      {items.map((it, i) => (<div key={it.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
        <span className="text-xs tabular-nums text-muted-foreground">{it.value}{unit}</span>
        <span aria-hidden className={cn("w-full rounded-t-md", i % 3 === 0 ? "bg-chart-1" : i % 3 === 1 ? "bg-chart-2" : "bg-chart-3")}
          style={{ height: `${Math.max(4, (it.value / max) * 100)}%` }} />
        <span className="w-full min-w-0 truncate text-center text-xs text-muted-foreground">{it.label}</span>
      </div>))}
    </div>
    <ul className="sr-only">{items.map((it) => <li key={it.label}>{it.label}: {it.value}{unit}</li>)}</ul>
  </div>);
}
export default WeightWidget;

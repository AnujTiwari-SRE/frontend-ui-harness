// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type StatsBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type StatsBlockProps = {
  heading: string;
  description?: string;
  items: StatsBlockItem[];
  variant?: "band" | "cards" | "split";
  className?: string;
};
/** Headline statistics band with context. */
export function StatsBlock({ heading, description, items, variant, className }: StatsBlockProps) {
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it) => (<div key={it.label} className="rounded-xl border border-border bg-card p-5">
        <dd className="text-3xl font-semibold tabular-nums text-foreground">{it.meta}</dd>
        <dt className="mt-1 font-medium text-foreground">{it.label}</dt>
        {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}
      </div>))}
    </dl>
    </div></section>);
}
export default StatsBlock;

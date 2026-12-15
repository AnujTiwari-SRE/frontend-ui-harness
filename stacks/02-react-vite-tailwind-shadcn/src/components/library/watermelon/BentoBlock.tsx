// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type BentoBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type BentoBlockProps = {
  heading: string;
  description?: string;
  items: BentoBlockItem[];
  variant?: "grid" | "split" | "showcase";
  className?: string;
};
/** Bento feature grid with one large and supporting cells. */
export function BentoBlock({ heading, description, items, variant, className }: BentoBlockProps) {
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it, i) => (<article key={it.label}
        className={cn("rounded-xl border border-border bg-card p-5 transition-colors hover:border-border-strong",
        i === 0 && "sm:col-span-2 lg:row-span-2", i === 3 && "sm:col-span-2")}>
        {it.meta ? <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{it.meta}</p> : null}
        <h3 className="mt-1 font-semibold text-foreground">{it.label}</h3>
        {it.detail ? <p className="mt-1 text-pretty text-sm text-muted-foreground">{it.detail}</p> : null}
      </article>))}
    </div>
    </div></section>);
}
export default BentoBlock;

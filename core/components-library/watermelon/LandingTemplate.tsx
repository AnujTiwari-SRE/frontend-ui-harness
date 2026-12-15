// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type LandingTemplateItem = { label: string; detail?: string; meta?: string; href?: string };
export type LandingTemplateProps = {
  heading: string;
  description?: string;
  items: LandingTemplateItem[];
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  variant?: "landing";
  className?: string;
};
/** Landing page template composition: hero, proof cards and primary action. */
export function LandingTemplate({ heading, description, items = [], primaryLabel = "Get started", primaryHref = "#", secondaryLabel, secondaryHref, variant, className }: LandingTemplateProps) {
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 flex flex-wrap gap-3">
      <a href={primaryHref} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{primaryLabel}</a>
      {secondaryLabel ? <a href={secondaryHref ?? "#"} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondaryLabel}</a> : null}
    </div>
    {items.length ? <ul className="mt-10 grid gap-4 sm:grid-cols-3">
      {items.map((it) => (<li key={it.label} className="rounded-xl border border-border bg-card p-5">
        {it.meta ? <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{it.meta}</p> : null}
        <p className="mt-1 font-semibold text-foreground">{it.label}</p>
        {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</li>))}
    </ul> : null}
    </div></section>);
}
export default LandingTemplate;

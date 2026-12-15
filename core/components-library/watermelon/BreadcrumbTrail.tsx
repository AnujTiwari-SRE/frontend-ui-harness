// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type BreadcrumbTrailItem = { label: string; detail?: string; meta?: string; href?: string };
export type BreadcrumbTrailProps = {
  heading: string;
  description?: string;
  items: BreadcrumbTrailItem[];
  className?: string;
};
/** Breadcrumb trail with current-page marking. */
export function BreadcrumbTrail({ heading, description, items, className }: BreadcrumbTrailProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <nav aria-label="Breadcrumb" className="mt-4"><ol className="flex flex-wrap items-center gap-1 text-sm">
      {items.map((it, i) => (<li key={it.label} className="flex items-center gap-1">
        {i > 0 ? <span aria-hidden className="text-muted-foreground">/</span> : null}
        {i === items.length - 1
          ? <span aria-current="page" className="inline-flex min-h-11 items-center px-2 font-medium text-foreground">{it.label}</span>
          : <a href={it.href ?? "#"} className="inline-flex min-h-11 items-center rounded-md px-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{it.label}</a>}
      </li>))}
    </ol></nav>
  </div>);
}
export default BreadcrumbTrail;

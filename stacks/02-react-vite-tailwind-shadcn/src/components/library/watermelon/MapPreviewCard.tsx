// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type MapPreviewCardItem = { label: string; detail?: string; meta?: string; href?: string };
export type MapPreviewCardProps = {
  heading: string;
  description?: string;
  items: MapPreviewCardItem[];
  className?: string;
};
/** Location cards with address, hours and directions action. No map tiles are faked; caller supplies the map link. */
export function MapPreviewCard({ heading, description, items, className }: MapPreviewCardProps) {
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (<article key={it.label} className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-border-strong">
        {it.meta ? <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{it.meta}</p> : null}
        <h3 className="mt-1 font-semibold text-foreground">{it.label}</h3>
        {it.detail ? <p className="mt-1 text-pretty text-sm text-muted-foreground">{it.detail}</p> : null}
        {it.href ? <a href={it.href} className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Get directions</a> : null}
      </article>))}
    </div>
    </div></section>);
}
export default MapPreviewCard;

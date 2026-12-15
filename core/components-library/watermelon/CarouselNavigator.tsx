// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type CarouselNavigatorItem = { label: string; detail?: string; meta?: string; href?: string };
export type CarouselNavigatorProps = {
  heading: string;
  description?: string;
  items: CarouselNavigatorItem[];
  className?: string;
};
/** Carousel with numbered navigation and previous/next controls. */
export function CarouselNavigator({ heading, description, items, className }: CarouselNavigatorProps) {
  const [index, setIndex] = useState(0);
  const go = (d: number) => setIndex((i) => (i + d + items.length) % Math.max(1, items.length));
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card" aria-roledescription="carousel" aria-label={heading}>
      <div className="flex transition-transform duration-500 motion-reduce:transition-none" style={{ transform: `translateX(-${index * 100}%)` }}>
        {items.map((it, i) => (<article key={it.label} aria-hidden={i !== index} className="w-full shrink-0 p-6 sm:p-8">
          {it.meta ? <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{it.meta}</p> : null}
          <h3 className="mt-1 text-xl font-semibold text-foreground">{it.label}</h3>
          {it.detail ? <p className="mt-2 max-w-xl text-pretty text-muted-foreground">{it.detail}</p> : null}
        </article>))}
      </div></div>
    <div className="mt-4 flex items-center justify-between gap-4">
      <div className="flex gap-2">{items.map((it, i) => (<button key={it.label} type="button" aria-label={`Show ${it.label}`} aria-current={i === index}
        onClick={() => setIndex(i)} className={cn("min-h-11 min-w-11 rounded-full border text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        i === index ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-accent")}>{i + 1}</button>))}</div>
      <div className="flex gap-2">
        <button type="button" onClick={() => go(-1)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Previous</button>
        <button type="button" onClick={() => go(1)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Next</button>
      </div></div>
    </div></section>);
}
export default CarouselNavigator;

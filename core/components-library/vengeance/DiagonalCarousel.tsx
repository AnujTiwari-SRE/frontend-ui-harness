// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type DiagonalSlide = { src?: string; alt: string; caption?: string };
export type DiagonalCarouselProps = { slides?: DiagonalSlide[]; className?: string };
const defaults: DiagonalSlide[] = ["North", "East", "South", "West", "Centre"].map((n) => ({ alt: n, caption: n }));
/** Diagonal carousel: slides queue along a rising diagonal, active slide front and centre. */
export function DiagonalCarousel({ slides = defaults, className }: DiagonalCarouselProps) {
  const [index, setIndex] = useState(0);
  const n = slides.length;
  const go = (d: number) => setIndex((i) => (i + d + n) % n);
  const offset = (i: number) => { let o = i - index; if (o > n / 2) o -= n; if (o < -n / 2) o += n; return o; };
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="relative flex h-64 items-center justify-center overflow-hidden" role="region" aria-roledescription="carousel" aria-label="Diagonal carousel">
        {slides.map((s, i) => {
          const o = offset(i), abs = Math.abs(o);
          return (
            <figure key={i} aria-hidden={o !== 0}
              className="absolute h-44 w-60 overflow-hidden rounded-[var(--radius-media)] border border-border bg-card shadow-lg transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translate(${o * 46}%, ${o * -16}%) rotate(${o * 4}deg) scale(${1 - abs * 0.1})`, opacity: abs > 2 ? 0 : 1 - abs * 0.28, zIndex: 10 - abs }}>
              {s.src ? <img src={s.src} alt={s.alt} className="h-full w-full object-cover" />
                : <div role="img" aria-label={s.alt} className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-accent via-card to-primary-subtle text-lg font-semibold text-foreground">{s.caption ?? s.alt}</div>}
            </figure>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft aria-hidden className="h-4 w-4" /></button>
        <span aria-live="polite" className="min-w-24 text-center text-sm font-medium text-foreground">{slides[index]?.caption ?? slides[index]?.alt}</span>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ArrowRight aria-hidden className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
export default DiagonalCarousel;

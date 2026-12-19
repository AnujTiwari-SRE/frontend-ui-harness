// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type CarouselSlide = { src?: string; alt: string; caption?: string };
export type PerspectiveCarouselProps = { slides?: CarouselSlide[]; className?: string };
const defaults: CarouselSlide[] = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon"].map((n) => ({ alt: n, caption: n }));
/** 3D perspective carousel: side slides recede and rotate, centre slide faces you. */
export function PerspectiveCarousel({ slides = defaults, className }: PerspectiveCarouselProps) {
  const [index, setIndex] = useState(0);
  const n = slides.length;
  const go = (d: number) => setIndex((i) => (i + d + n) % n);
  const offset = (i: number) => { let o = i - index; if (o > n / 2) o -= n; if (o < -n / 2) o += n; return o; };
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="relative flex h-56 items-center justify-center overflow-hidden [perspective:1000px]" role="region" aria-roledescription="carousel" aria-label="Perspective carousel">
        {slides.map((s, i) => {
          const o = offset(i), abs = Math.abs(o);
          return (
            <figure key={i} aria-hidden={o !== 0}
              className="absolute h-44 w-56 overflow-hidden rounded-[var(--radius-media)] border border-border bg-card shadow-lg transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateX(${o * 62}%) translateZ(${-abs * 140}px) rotateY(${-o * 32}deg) scale(${1 - abs * 0.08})`, opacity: abs > 2 ? 0 : 1 - abs * 0.25, zIndex: 10 - abs, pointerEvents: o === 0 ? "auto" : "none" }}>
              {s.src ? <img src={s.src} alt={s.alt} className="h-full w-full object-cover" />
                : <div role="img" aria-label={s.alt} className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle via-card to-accent text-lg font-semibold text-foreground">{s.caption ?? s.alt}</div>}
            </figure>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
        <div className="flex gap-1.5">
          {slides.map((s, i) => (
            <button key={i} type="button" onClick={() => setIndex(i)} aria-label={`Go to slide ${i + 1}: ${s.alt}`} aria-current={i === index}
              className="grid h-11 w-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span aria-hidden className={cn("block h-2 w-6 origin-center rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none", i === index ? "scale-x-100 bg-primary" : "scale-x-[0.33] bg-border-strong")} />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight aria-hidden className="h-4 w-4" /></button>
      </div>
      <p aria-live="polite" className="mt-2 text-center text-sm text-muted-foreground">{slides[index]?.caption ?? slides[index]?.alt}</p>
    </div>
  );
}
export default PerspectiveCarousel;

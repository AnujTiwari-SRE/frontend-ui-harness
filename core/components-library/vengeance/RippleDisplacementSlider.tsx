// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type RippleSlide = { src?: string; alt: string; title: string };
export type RippleDisplacementSliderProps = { slides?: RippleSlide[]; className?: string };
const defaults: RippleSlide[] = [
  { alt: "First scene", title: "First scene" }, { alt: "Second scene", title: "Second scene" }, { alt: "Third scene", title: "Third scene" },
];
/** Full-bleed slider whose transitions ripple outward from the centre
    (CSS clip/blur re-implementation of the upstream WebGL displacement). */
export function RippleDisplacementSlider({ slides = defaults, className }: RippleDisplacementSliderProps) {
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  const go = (d: number) => { setPrevious(index); setIndex((i) => (i + d + slides.length) % slides.length); };
  const render = (s: RippleSlide, i: number, layer: "base" | "incoming") => (
    <figure key={`${layer}-${i}`} aria-hidden={layer === "base"}
      className={cn("absolute inset-0", layer === "incoming" && "motion-safe:animate-[v-ripple-in_900ms_ease-out]")}>
      {s.src ? <img src={s.src} alt={layer === "incoming" ? s.alt : ""} className="h-full w-full object-cover" />
        : <div role={layer === "incoming" ? "img" : undefined} aria-label={layer === "incoming" ? s.alt : undefined}
            className={cn("flex h-full w-full items-center justify-center text-2xl font-semibold text-foreground",
              i % 3 === 0 && "bg-gradient-to-br from-primary-subtle to-accent",
              i % 3 === 1 && "bg-gradient-to-tr from-accent to-primary-subtle",
              i % 3 === 2 && "bg-gradient-to-bl from-muted to-primary-subtle")}>{s.title}</div>}
    </figure>
  );
  return (
    <div className={cn("relative h-80 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-md", className)}
      role="region" aria-roledescription="carousel" aria-label="Ripple slider">
      <style>{`@keyframes v-ripple-in{0%{clip-path:circle(0% at 50% 50%);filter:blur(14px) saturate(1.6);transform:scale(1.12)}55%{filter:blur(3px)}100%{clip-path:circle(120% at 50% 50%);filter:blur(0);transform:scale(1)}}`}</style>
      {previous !== null && previous !== index ? render(slides[previous], previous, "base") : null}
      {render(slides[index], index, "incoming")}
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background/50 motion-safe:animate-ping" key={index} />
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-foreground/50 to-transparent p-5">
        <p aria-live="polite" className="text-sm font-semibold text-background">{slides[index].title}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-full bg-background/85 p-2 text-foreground shadow-sm outline-none backdrop-blur transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-full bg-background/85 p-2 text-foreground shadow-sm outline-none backdrop-blur transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"><ChevronRight aria-hidden className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
export default RippleDisplacementSlider;

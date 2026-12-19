// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { Quote, Star } from "lucide-react";
import { cn } from "../../../lib/utils";
export type Testimonial = { quote: string; name: string; role: string; rating?: number };
export type TestimonialsCardProps = { testimonials?: Testimonial[]; interval?: number; className?: string };
const defaults: Testimonial[] = [
  { quote: "It replaced three tools and a spreadsheet. The team noticed within a week.", name: "Priya Nair", role: "Operations lead", rating: 5 },
  { quote: "Setup took an afternoon. Support answered in minutes, with context.", name: "Marcus Lee", role: "Founder", rating: 5 },
  { quote: "The first dashboard our whole team actually opens every morning.", name: "Sofia Rossi", role: "Product manager", rating: 4 },
];
/** Animated testimonial stack: cards cycle forward, click a card or dot to jump. */
export function TestimonialsCard({ testimonials = defaults, interval = 4500, className }: TestimonialsCardProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || testimonials.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % testimonials.length), interval);
    return () => clearInterval(id);
  }, [paused, testimonials.length, interval]);
  return (
    <div className={cn("flex flex-col items-center gap-5", className)}
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="relative h-56 w-full max-w-md">
        {testimonials.map((t, i) => {
          const offset = (i - index + testimonials.length) % testimonials.length;
          return (
            <figure key={t.name} aria-hidden={offset !== 0}
              className="absolute inset-0 flex flex-col rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-md transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `translateY(${offset * 14}px) scale(${1 - offset * 0.05}) rotate(${offset === 0 ? 0 : offset % 2 ? 1.5 : -1.5}deg)`,
                opacity: offset > 2 ? 0 : 1 - offset * 0.22, zIndex: testimonials.length - offset, pointerEvents: offset === 0 ? "auto" : "none" }}>
              <Quote aria-hidden className="h-6 w-6 text-primary" />
              <blockquote className="mt-3 flex-1 text-base leading-relaxed text-card-foreground">{t.quote}</blockquote>
              <figcaption className="mt-4 flex items-center justify-between">
                <span>
                  <span className="block text-sm font-semibold text-foreground">{t.name}</span>
                  <span className="block text-xs text-muted-foreground">{t.role}</span>
                </span>
                {t.rating ? (
                  <span className="flex gap-0.5" role="img" aria-label={`Rated ${t.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, s) => (
                      <Star key={s} aria-hidden className={cn("h-4 w-4", s < (t.rating ?? 0) ? "fill-[var(--warning)] text-warning" : "text-border-strong")} />
                    ))}
                  </span>
                ) : null}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="flex gap-2">
        {testimonials.map((t, i) => (
          <button key={t.name} type="button" onClick={() => setIndex(i)} aria-label={`Show testimonial from ${t.name}`} aria-current={i === index}
            className="group grid h-11 w-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span aria-hidden className={cn("block h-2 w-7 origin-center rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none",
              i === index ? "scale-x-100 bg-primary" : "scale-x-[0.29] bg-border-strong group-hover:bg-muted-foreground")} />
          </button>
        ))}
      </div>
    </div>
  );
}
export default TestimonialsCard;

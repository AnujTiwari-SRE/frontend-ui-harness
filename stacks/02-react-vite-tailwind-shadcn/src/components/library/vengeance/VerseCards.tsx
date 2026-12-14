// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { cn } from "../../../lib/utils";
export type VerseCard = { title: string; body: ReactNode };
export type VerseCardsProps = { triggerLabel?: string; cards?: VerseCard[]; className?: string };
const defaults: VerseCard[] = [
  { title: "First verse", body: "A short line worth keeping." },
  { title: "Second verse", body: "Another, fanned out beside it." },
  { title: "Third verse", body: "The deck opens like a hand of cards." },
];
/** Nav-style trigger that fans a deck of cards upward (CSS spring re-implementation of the GSAP reveal). */
export function VerseCards({ triggerLabel = "Verses", cards = defaults, className }: VerseCardsProps) {
  const [open, setOpen] = useState(false);
  const mid = (cards.length - 1) / 2;
  return (
    <div className={cn("relative flex min-h-72 flex-col items-center justify-end rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div aria-hidden={!open} className="pointer-events-none absolute inset-x-0 bottom-24 flex items-end justify-center">
        {cards.map((card, i) => {
          const offset = i - mid;
          return (
            <article key={card.title}
              className="absolute bottom-0 w-44 rounded-[var(--radius-card)] border border-border bg-card p-4 shadow-lg transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
              style={{
                transform: open
                  ? `translateX(${offset * 62}%) translateY(${-Math.abs(offset) * 10}px) rotate(${offset * 7}deg)`
                  : `translateX(0) translateY(24px) rotate(${offset * 2}deg) scale(0.92)`,
                opacity: open ? 1 : 0,
                transitionDelay: open ? `${i * 70}ms` : "0ms",
                zIndex: cards.length - Math.abs(offset),
              }}>
              <h3 className="text-sm font-semibold text-card-foreground">{card.title}</h3>
              <div className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{card.body}</div>
            </article>
          );
        })}
      </div>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="relative z-10 inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground shadow-md outline-none transition-colors hover:border-primary-border hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring">
        {triggerLabel}
        <ChevronUp aria-hidden className={cn("h-4 w-4 transition-transform duration-300 motion-reduce:transition-none", !open && "rotate-180")} />
      </button>
    </div>
  );
}
export default VerseCards;

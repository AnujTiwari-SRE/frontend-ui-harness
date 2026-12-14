// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type StaggerCard = { title: string; body: ReactNode; tall?: boolean };
export type StaggeredGridProps = { cards?: StaggerCard[]; className?: string };
const defaults: StaggerCard[] = [
  { title: "First", body: "Cards sit on an offset rhythm instead of a rigid row.", tall: true },
  { title: "Second", body: "Alternate columns drop by a step." },
  { title: "Third", body: "The eye travels diagonally." },
  { title: "Fourth", body: "Reveal staggers with the offset.", tall: true },
  { title: "Fifth", body: "Works for features, galleries, quotes." },
  { title: "Sixth", body: "Offset collapses on small screens." },
];
/** Offset card grid composition with staggered scroll reveal. */
export function StaggeredGrid({ cards = defaults, className }: StaggeredGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVisible(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {cards.map((card, i) => (
        <article key={card.title}
          className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-xs transition-[opacity,transform,border-color] duration-500 ease-out hover:border-border-strong motion-reduce:transition-none",
            card.tall && "sm:row-span-2",
            i % 3 === 1 && "lg:translate-y-8",
            visible ? "opacity-100" : "translate-y-6 opacity-0")}
          style={{ transitionDelay: `${i * 90}ms` }}>
          <h3 className="text-base font-semibold text-card-foreground">{card.title}</h3>
          <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.body}</div>
        </article>
      ))}
    </div>
  );
}
export default StaggeredGrid;

// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type OrbitCardsItem = { title: string; detail: string };
export type OrbitCardsProps = { heading: string; description?: string; items?: OrbitCardsItem[]; className?: string };
/** Cards settle in on a slow orbit ring as the section scrolls through view;
 *  ring rotation is scroll-linked (transform only), cards stagger with an
 *  ease-out curve, hover/focus lifts a card, reduced-motion renders settled. */
export function OrbitCards({ heading, description, items = [], className }: OrbitCardsProps) {
  const ref = useRef<HTMLElement>(null); const [p, setP] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    let raf = 0; const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(); const vh = innerHeight;
      setP(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))); }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); }; }, []);
  return (<section ref={ref} className={cn("relative overflow-hidden bg-surface px-4 py-20 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary-border opacity-50"
      style={{ transform: `translate(-50%,-50%) rotate(${p * 50}deg)` }} />
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-border opacity-60"
      style={{ transform: `translate(-50%,-50%) rotate(${-p * 34}deg)` }} />
    <div className="relative mx-auto max-w-4xl">
      <h2 className="text-4xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
      {items.length ? <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i, idx) => {
          const local = Math.min(1, Math.max(0, (p - 0.12 - idx * 0.07) / 0.25));
          const eased = 1 - Math.pow(1 - local, 3);
          return (<article key={i.title} tabIndex={0}
          className="rounded-xl border border-border bg-card p-5 shadow-sm transition-[border-color] duration-300 hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ opacity: eased, transform: `translateY(${(1 - eased) * 18}px) rotate(${(1 - eased) * (idx % 2 ? 1.2 : -1.2)}deg)` }}>
          <h3 className="font-semibold text-foreground">{i.title}</h3>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>); })}
      </div> : null}
    </div></section>);
}
export default OrbitCards;

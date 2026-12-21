// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: item var(--duration-normal) 250ms var(--ease-out), stagger 40ms, total capped at 350ms (ui-motion law). Reduced motion: all items visible immediately, no stagger.
"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const STAGGERED_REVEAL_LIST_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-out", spring: null, reducedMotion: "items visible immediately" } as const;
export type StaggeredRevealListProps = { items: string[]; emptyLabel?: string; className?: string };
/** List items cascade in once when scrolled into view; delay is capped so the whole stagger stays under 350ms. */
export function StaggeredRevealList({ items, emptyLabel = "Nothing here yet.", className }: StaggeredRevealListProps) {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  if (items.length === 0) return <p className={cn("text-sm text-muted-foreground", className)}>{emptyLabel}</p>;
  return (
    <ul ref={ref} className={cn("divide-y divide-border", className)}>
      {items.map((item, i) => (
        <li key={item} className={cn("py-3 text-sm text-foreground transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-out)] motion-reduce:transition-none",
          shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0")}
          style={{ transitionDelay: shown ? `${Math.min(i * 40, 350)}ms` : "0ms" }}>{item}</li>))}
    </ul>);
}
export default StaggeredRevealList;

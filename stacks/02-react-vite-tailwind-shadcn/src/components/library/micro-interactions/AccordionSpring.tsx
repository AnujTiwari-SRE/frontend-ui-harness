// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: panel reveal var(--duration-normal) 250ms var(--ease-spring) clip-path+opacity+translateY (height snaps; layout properties are never animated — GPU allowlist). Reduced motion: panel shows/hides instantly.
"use client";

import { useEffect, useId, useState } from "react";
import { cn } from "../../../lib/utils";
export const ACCORDION_SPRING_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-spring", spring: { stiffness: 320, damping: 26, mass: 1 }, reducedMotion: "instant show/hide" } as const;
export type AccordionSpringItem = { heading: string; body: string };
export type AccordionSpringProps = { items: AccordionSpringItem[]; className?: string };
/** Accordion whose panel springs open via clip-path/transform. Height itself is never animated (GPU allowlist). */
export function AccordionSpring({ items, className }: AccordionSpringProps) {
  const [open, setOpen] = useState(0);
  const base = useId();
  return (
    <div className={cn("divide-y divide-border rounded-[var(--radius-card)] border border-border bg-card", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.heading}>
            <h3>
              <button type="button" id={`${base}-h${i}`} aria-expanded={isOpen} aria-controls={`${base}-p${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
                {item.heading}
                <span aria-hidden className={cn("transition-transform duration-[var(--duration-normal)] ease-[var(--ease-spring)] motion-reduce:transition-none", isOpen && "rotate-45")}>+</span>
              </button>
            </h3>
            {isOpen ? <AccordionPanel id={`${base}-p${i}`} labelledBy={`${base}-h${i}`} body={item.body} /> : null}
          </div>);
      })}
    </div>);
}
function AccordionPanel({ id, labelledBy, body }: { id: string; labelledBy: string; body: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => { const raf = requestAnimationFrame(() => setShown(true)); return () => cancelAnimationFrame(raf); }, []);
  return (
    <div id={id} role="region" aria-labelledby={labelledBy}
      className="origin-top px-5 pb-5 text-pretty text-sm text-muted-foreground transition-[transform,opacity,clip-path] duration-[var(--duration-normal)] ease-[var(--ease-spring)] motion-reduce:transition-none"
      style={{ clipPath: shown ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", transform: shown ? "translateY(0)" : "translateY(-4px)", opacity: shown ? 1 : 0 }}>
      {body}
    </div>);
}
export default AccordionSpring;

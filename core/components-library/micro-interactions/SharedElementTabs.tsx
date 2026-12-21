// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: indicator travel var(--duration-normal) 250ms var(--ease-snappy) via transform translateX+scaleX (no layout animation). Reduced motion: indicator jumps instantly to the active tab.
"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const SHARED_ELEMENT_TABS_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-snappy", spring: { stiffness: 500, damping: 34, mass: 1 }, reducedMotion: "indicator jumps instantly" } as const;
export type SharedElementTab = { label: string; body: string };
export type SharedElementTabsProps = { label: string; tabs: SharedElementTab[]; className?: string };
/** One indicator element travels between tabs (shared-element), measured once and moved by transform only. */
export function SharedElementTabs({ label, tabs, className }: SharedElementTabsProps) {
  const [active, setActive] = useState(0);
  const [box, setBox] = useState({ x: 0, w: 0 });
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  useLayoutEffect(() => {
    const el = tabRefs.current[active];
    if (el) setBox({ x: el.offsetLeft, w: el.offsetWidth });
  }, [active, tabs.length]);
  const onKey = (e: React.KeyboardEvent) => {
    const last = tabs.length - 1;
    let next: number | null = null;
    if (e.key === "ArrowRight") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next !== null) { e.preventDefault(); setActive(next); tabRefs.current[next]?.focus(); }
  };
  return (
    <div className={className}>
      <div role="tablist" aria-label={label} onKeyDown={onKey} className="relative inline-flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
        <span aria-hidden className="absolute left-0 top-1 h-[calc(100%-0.5rem)] w-10 origin-left rounded-full bg-primary transition-transform duration-[var(--duration-normal)] ease-[var(--ease-snappy)] motion-reduce:transition-none"
          style={{ transform: `translateX(${box.x}px) scaleX(${box.w / 40 || 1})` }} />
        {tabs.map((t, i) => (
          <button key={t.label} ref={(el) => { tabRefs.current[i] = el; }} type="button" role="tab"
            id={`${base}-t${i}`} aria-selected={active === i} aria-controls={`${base}-p${i}`} tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={cn("relative min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              active === i ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>{t.label}</button>))}
      </div>
      {tabs[active] ? <div role="tabpanel" id={`${base}-p${active}`} aria-labelledby={`${base}-t${active}`} tabIndex={0}
        className="mt-4 max-w-prose text-pretty text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{tabs[active].body}</div> : null}
    </div>);
}
export default SharedElementTabs;

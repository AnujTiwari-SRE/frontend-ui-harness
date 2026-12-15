// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedTopDockItem = { label: string; hint?: string; href: string };
export type AnimatedTopDockProps = { heading: string; items: AnimatedTopDockItem[]; className?: string };
/** Animated top dock: items magnify by proximity to the hovered/focused item
 *  (macOS-style falloff, transform-origin bottom), hints show as labels under
 *  the dock, keyboard focus magnifies too, reduced-motion keeps size static.
 *  Note: v20.3 rendered a filter list; v20.4 restores the dock pattern while
 *  keeping the same props. */
export function AnimatedTopDock({ heading, items, className }: AnimatedTopDockProps) {
  const [hot, setHot] = useState<number | null>(null);
  const scaleFor = (i: number) => {
    if (hot === null) return 1;
    const d = Math.abs(i - hot);
    return d === 0 ? 1.28 : d === 1 ? 1.14 : d === 2 ? 1.05 : 1;
  };
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-2xl text-center">
    <h2 className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <nav aria-label={heading} onPointerLeave={() => setHot(null)}
      className="mt-8 inline-flex max-w-full items-end gap-1 overflow-x-auto rounded-2xl border border-border bg-card/80 px-3 pb-3 pt-4 shadow-sm backdrop-blur-md">
      {items.map((i, idx) => (
        <a key={i.label} href={i.href}
          onPointerEnter={() => setHot(idx)} onFocus={() => setHot(idx)} onBlur={() => setHot(null)}
          className="group flex min-w-16 flex-col items-center gap-1.5 rounded-xl px-2 py-1 text-foreground transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none motion-reduce:!transform-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ transform: `scale(${scaleFor(idx)})`, transformOrigin: "bottom center" }}>
          <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-subtle text-base font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            {i.label.charAt(0)}
          </span>
          <span className="text-xs font-medium leading-tight">{i.label}</span>
          {i.hint ? <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{i.hint}</kbd> : null}
        </a>))}
    </nav>
    {items.length === 0 ? <p className="mt-6 text-sm text-muted-foreground">No dock items yet.</p> : null}
    </div></section>);
}
export default AnimatedTopDock;

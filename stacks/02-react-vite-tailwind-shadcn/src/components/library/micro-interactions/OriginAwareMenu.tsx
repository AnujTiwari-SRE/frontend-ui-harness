// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: enter var(--duration-fast) 150ms var(--ease-out) from scale(0.92) at trigger corner; exit var(--duration-instant) 75ms var(--ease-in-out). Reduced motion: menu appears/disappears instantly, focus behaviour unchanged.
"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const ORIGIN_AWARE_MENU_MOTION = { owner: "css", durationMs: 150, durationToken: "--duration-fast", easingToken: "--ease-out", spring: null, reducedMotion: "instant show/hide" } as const;
export type OriginAwareMenuItem = { label: string; onSelect: () => void; destructive?: boolean };
export type OriginAwareMenuProps = { label: string; items: OriginAwareMenuItem[]; align?: "start" | "end"; className?: string };
/** Menu that grows out of its trigger corner (transform-origin aware), so cause and effect stay visually linked. */
export function OriginAwareMenu({ label, items, align = "start", className }: OriginAwareMenuProps) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const close = (refocus = true) => {
    setShown(false);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setOpen(false), reduced ? 0 : 75);
    if (refocus) triggerRef.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => setShown(true));
    itemRefs.current[0]?.focus();
    return () => cancelAnimationFrame(raf);
  }, [open]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); itemRefs.current[(i + 1) % items.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); itemRefs.current[(i - 1 + items.length) % items.length]?.focus(); }
    else if (e.key === "Home") { e.preventDefault(); itemRefs.current[0]?.focus(); }
    else if (e.key === "End") { e.preventDefault(); itemRefs.current[items.length - 1]?.focus(); }
    else if (e.key === "Tab") close(false);
  };
  return (
    <div className={cn("relative inline-block", className)}>
      <button ref={triggerRef} type="button" aria-haspopup="menu" aria-expanded={open} aria-controls={`${base}-menu`}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(e) => { if (e.key === "ArrowDown" && !open) { e.preventDefault(); setOpen(true); } }}
        className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
        {label}<span aria-hidden className={cn("transition-transform duration-[var(--duration-fast)] motion-reduce:transition-none", open && "rotate-180")}>▾</span>
      </button>
      {open ? (
        <div id={`${base}-menu`} role="menu" aria-label={label}
          className={cn("absolute top-full z-50 mt-2 min-w-48 rounded-[var(--radius-card)] border border-border bg-popover p-1.5 shadow-lg transition-[transform,opacity] motion-reduce:transition-none",
            align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
            shown ? "scale-100 opacity-100 duration-[var(--duration-fast)] ease-[var(--ease-out)]" : "scale-[0.92] opacity-0 duration-[var(--duration-instant)] ease-[var(--ease-in-out)]")}>
          {items.map((item, i) => (
            <button key={item.label} ref={(el) => { itemRefs.current[i] = el; }} type="button" role="menuitem"
              onClick={() => { close(); item.onSelect(); }} onKeyDown={(e) => onKey(e, i)}
              className={cn("flex min-h-11 w-full items-center rounded-[var(--radius-control)] px-3 py-2 text-left text-sm transition-colors duration-[var(--duration-instant)] hover:bg-accent focus-visible:bg-accent focus-visible:outline-none motion-reduce:transition-none",
                item.destructive ? "text-destructive" : "text-popover-foreground")}>{item.label}</button>))}
        </div>) : null}
    </div>);
}
export default OriginAwareMenu;

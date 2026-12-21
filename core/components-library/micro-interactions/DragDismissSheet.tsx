// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS (snap-back) + pointer tracking (direct manipulation) owns this element; no second engine.
// Timing spec: drag follows pointer 1:1; dismiss past 96px or fast flick; snap-back var(--duration-normal) 250ms var(--ease-spring). Reduced motion: drag still works (direct manipulation); snap-back and dismiss are instant.
"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const DRAG_DISMISS_SHEET_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-spring", spring: { stiffness: 300, damping: 28, mass: 1 }, reducedMotion: "instant snap-back/dismiss" } as const;
export type DragDismissSheetProps = { title: string; open: boolean; onClose: () => void; children: React.ReactNode; className?: string };
/** Bottom sheet you can drag down to dismiss; Escape and the close button do the same for keyboard users. */
export function DragDismissSheet({ title, open, onClose, children, className }: DragDismissSheetProps) {
  const [dy, setDy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0); const lastY = useRef(0); const lastT = useRef(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);
  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); (returnFocus.current as HTMLElement | null)?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  const end = () => {
    setDragging(false);
    const velocity = (lastY.current - startY.current) / Math.max(1, performance.now() - lastT.current);
    if (dy > 96 || velocity > 0.6) { setDy(0); onClose(); } else setDy(0);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" aria-label="Close sheet" onClick={onClose}
        className="absolute inset-0 bg-foreground transition-opacity duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        style={{ opacity: Math.max(0.15, 0.45 - dy / 600) }} />
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cn("relative w-full max-w-lg rounded-t-[var(--radius-card)] border border-border bg-card p-5 shadow-xl", !dragging && "transition-transform duration-[var(--duration-normal)] ease-[var(--ease-spring)] motion-reduce:transition-none", className)}
        style={{ transform: `translateY(${dy}px)` }}>
        <div role="button" tabIndex={0} aria-label="Drag down to dismiss, or press Escape"
          className="mx-auto mb-4 h-6 w-24 cursor-grab touch-none rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          onPointerDown={(e) => { setDragging(true); startY.current = e.clientY; lastY.current = e.clientY; lastT.current = performance.now(); e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { if (dragging) { lastY.current = e.clientY; setDy(Math.max(0, e.clientY - startY.current)); } }}
          onPointerUp={end} onPointerCancel={end}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClose(); } }}>
          <span aria-hidden className="mx-auto block h-1.5 w-12 rounded-full bg-border-strong" />
        </div>
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <button ref={closeRef} type="button" aria-label="Close" onClick={onClose}
            className="rounded-[var(--radius-control)] px-2 py-1 text-muted-foreground transition-colors duration-[var(--duration-instant)] hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">✕</button>
        </div>
        <div className="mt-3 text-pretty text-sm text-muted-foreground">{children}</div>
      </div>
    </div>);
}
export default DragDismissSheet;

// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: ripple scale 0->2.4 + fade var(--duration-slow) 450ms var(--ease-out) from the exact press point; keyboard press ripples from centre. Reduced motion: no ripple; pressed state shown by colour only.
"use client";

import { useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const RIPPLE_PRESS_MOTION = { owner: "css", durationMs: 450, durationToken: "--duration-slow", easingToken: "--ease-out", spring: null, reducedMotion: "no ripple, colour pressed state" } as const;
export type RipplePressProps = { label: string; onClick?: () => void; disabled?: boolean; className?: string };
/** Button with a ripple that starts where the press actually landed, not from a fixed centre. */
export function RipplePress({ label, onClick, disabled, className }: RipplePressProps) {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; size: number }[]>([]);
  const nextId = useRef(0);
  const spawn = (x: number, y: number, size: number) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = nextId.current++;
    setRipples((r) => [...r.slice(-3), { id, x, y, size }]);
    setTimeout(() => setRipples((r) => r.filter((p) => p.id !== id)), 450);
  };
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(); spawn(e.clientX - r.left, e.clientY - r.top, Math.max(r.width, r.height)); }}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { const r = e.currentTarget.getBoundingClientRect(); spawn(r.width / 2, r.height / 2, Math.max(r.width, r.height)); } }}
      className={cn("relative min-h-11 overflow-hidden rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity duration-[var(--duration-fast)] hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none", className)}>
      {ripples.map((p) => (
        <span key={p.id} aria-hidden className="pointer-events-none absolute rounded-full bg-primary-foreground opacity-30 transition-[transform,opacity] duration-[var(--duration-slow)] ease-[var(--ease-out)] motion-reduce:hidden"
          ref={(el) => { if (el) requestAnimationFrame(() => { el.style.transform = "translate(-50%,-50%) scale(2.4)"; el.style.opacity = "0"; }); }}
          style={{ left: p.x, top: p.y, width: p.size, height: p.size, transform: "translate(-50%,-50%) scale(0)" }} />))}
      <span className="relative">{label}</span>
    </button>);
}
export default RipplePress;

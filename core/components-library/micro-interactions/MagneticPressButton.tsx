// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: lean follow var(--duration-fast) 150ms var(--ease-out), max 6px; press squash scale(0.96,0.92); release var(--duration-normal) 250ms var(--ease-spring). Reduced motion: no lean, no squash; plain button with colour hover only.
"use client";

import { useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const MAGNETIC_PRESS_BUTTON_MOTION = { owner: "css", durationMs: 250, durationToken: "--duration-normal", easingToken: "--ease-spring", spring: { stiffness: 380, damping: 20, mass: 1 }, reducedMotion: "no lean or squash" } as const;
export type MagneticPressButtonProps = { label: string; onClick?: () => void; disabled?: boolean; className?: string };
/** Variant of motion/MagneticButton (which only leans, as a link): this button also squashes on press and springs back on release. */
export function MagneticPressButton({ label, onClick, disabled, className }: MagneticPressButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pressed, setPressed] = useState(false);
  const lean = (e: React.PointerEvent) => {
    const el = ref.current; if (!el || e.pointerType !== "mouse") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(-6, Math.min(6, (e.clientX - r.left - r.width / 2) * 0.18));
    const y = Math.max(-4, Math.min(4, (e.clientY - r.top - r.height / 2) * 0.28));
    el.style.transform = `translate(${x}px,${y}px) scale(${pressed ? "0.96,0.92" : "1,1"})`;
  };
  const reset = () => { setPressed(false); if (ref.current) ref.current.style.transform = ""; };
  return (
    <button ref={ref} type="button" disabled={disabled} onClick={onClick}
      onPointerMove={lean} onPointerLeave={reset} onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)}
      className={cn("inline-flex min-h-11 items-center rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-[transform,opacity] duration-[var(--duration-normal)] ease-[var(--ease-spring)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none", className)}>
      {label}
    </button>);
}
export default MagneticPressButton;

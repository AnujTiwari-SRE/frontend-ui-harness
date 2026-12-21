// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): rAF owns this element; no second engine.
// Timing spec: value tween var(--duration-slow) 450ms easeOutCubic, tabular-nums so width never jitters. Reduced motion: value snaps to the final number.
"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const NUMBER_MORPH_MOTION = { owner: "raf", durationMs: 450, durationToken: "--duration-slow", easingToken: "--ease-out", spring: null, reducedMotion: "value snaps instantly" } as const;
export type NumberMorphProps = { value: number; format?: (n: number) => string; label?: string; className?: string };
/** Number tweens to its new value instead of jumping; screen readers always hear the exact final value. */
export function NumberMorph({ value, format = (n) => Math.round(n).toLocaleString(), label, className }: NumberMorphProps) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; setShown(value); return; }
    const startValue = from.current; const start = performance.now(); let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startValue + (value - startValue) * eased;
      setShown(current); from.current = current;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span className={cn("tabular-nums text-foreground", className)}>
      <span aria-hidden>{format(shown)}</span>
      <span className="sr-only">{label ? `${label}: ` : ""}{format(value)}</span>
    </span>);
}
export default NumberMorph;

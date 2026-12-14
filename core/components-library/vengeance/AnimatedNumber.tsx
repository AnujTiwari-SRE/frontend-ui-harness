// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedNumberProps = { value: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string };
/** Number that springs to each new value with tabular figures (no layout jitter). */
export function AnimatedNumber({ value, decimals = 0, prefix = "", suffix = "", duration = 700, className }: AnimatedNumberProps) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; setShown(value); return; }
    const start = from.current, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = start + (value - start) * eased;
      from.current = v; setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <span className={cn("tabular-nums text-foreground", className)} aria-label={`${prefix}${value.toFixed(decimals)}${suffix}`}>
    <span aria-hidden>{prefix}{shown.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>
  </span>;
}
export default AnimatedNumber;

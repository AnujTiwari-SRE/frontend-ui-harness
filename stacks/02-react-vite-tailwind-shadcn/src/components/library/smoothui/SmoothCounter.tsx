// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type SmoothCounterProps = { value: number; label: string; suffix?: string; className?: string };
/** Count-up stat with tabular figures. */
export function SmoothCounter({ value, label, suffix = "", className }: SmoothCounterProps) {
  const [shown, setShown] = useState(value); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect();
      const t0 = performance.now(); const tick = (now: number) => { const p = Math.min(1, (now - t0) / 900);
        setShown(Math.round(value * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick); }, { threshold: 0.5 });
    io.observe(el); return () => { io.disconnect(); cancelAnimationFrame(raf); }; }, [value]);
  return (<div ref={ref} className={cn("rounded-xl border border-border bg-card p-5", className)}>
    <p className="text-3xl font-semibold tabular-nums text-foreground" aria-label={`${value}${suffix} ${label}`}>
      <span aria-hidden>{shown.toLocaleString()}{suffix}</span></p>
    <p className="mt-1 text-sm text-muted-foreground">{label}</p></div>);
}
export default SmoothCounter;

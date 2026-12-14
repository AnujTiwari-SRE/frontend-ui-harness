// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type StatItem = { label: string; value: number; prefix?: string; suffix?: string; decimals?: number };
export type StatsCounterProps = { stats?: StatItem[]; duration?: number; className?: string };
const defaults: StatItem[] = [
  { label: "Projects shipped", value: 240, suffix: "+" },
  { label: "Active users", value: 18, suffix: "k" },
  { label: "Uptime", value: 99.9, suffix: "%", decimals: 1 },
  { label: "Countries", value: 32 },
];
/** Stat row that counts up once when scrolled into view. */
export function StatsCounter({ stats = defaults, duration = 1600, className }: StatsCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min((t - t0) / duration, 1);
        setProgress(1 - Math.pow(1 - p, 3));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [duration]);
  return (
    <div ref={ref} className={cn("grid grid-cols-2 gap-4 md:grid-cols-4", className)}>
      {stats.map((s) => (
        <div key={s.label} className="rounded-[var(--radius-card)] border border-border bg-card p-5 text-center shadow-xs">
          <p className="text-3xl font-semibold tabular-nums text-foreground" aria-label={`${s.prefix ?? ""}${s.value}${s.suffix ?? ""} ${s.label}`}>
            <span aria-hidden>{s.prefix}{(s.value * progress).toLocaleString(undefined, { minimumFractionDigits: s.decimals ?? 0, maximumFractionDigits: s.decimals ?? 0 })}{s.suffix}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
export default StatsCounter;

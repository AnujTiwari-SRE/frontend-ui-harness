import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedCircularProgressBarProps = { value: number; max?: number; size?: number; strokeWidth?: number; className?: string; label?: string };
export function AnimatedCircularProgressBar({ value, max = 100, size = 120, strokeWidth = 10, className, label }: AnimatedCircularProgressBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(value); return; }
    let raf = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries[0]?.isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => { const p = Math.min((now - t0) / 1100, 1); setShown(value * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [value]);
  const r = (size - strokeWidth) / 2, c = 2 * Math.PI * r, pct = Math.min(shown / max, 1);
  return (
    <div ref={ref} className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={max} aria-label={label ?? "Progress"}>
      <svg data-illustration width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--border)" strokeWidth={strokeWidth} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--primary)" strokeWidth={strokeWidth} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
      </svg>
      <span className="absolute text-lg font-semibold tabular-nums text-foreground">{Math.round(pct * 100)}%</span>
    </div>
  );
}
export default AnimatedCircularProgressBar;

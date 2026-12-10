import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type NumberTickerProps = { value: number; decimals?: number; prefix?: string; suffix?: string; duration?: number; className?: string };
export function NumberTicker({ value, decimals = 0, prefix = "", suffix = "", duration = 1400, className }: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setDisplay(value); return; }
    let raf = 0; let started = false;
    const io = new IntersectionObserver((entries) => {
      if (started || !entries[0]?.isIntersecting) return; started = true;
      const t0 = performance.now();
      const tick = (now: number) => { const p = Math.min((now - t0) / duration, 1); const eased = 1 - Math.pow(1 - p, 3); setDisplay(value * eased); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick); io.disconnect();
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [value, duration]);
  const formatted = display.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return <span ref={ref} className={cn("font-sans tabular-nums", className)}>{prefix}{formatted}{suffix}</span>;
}
export default NumberTicker;

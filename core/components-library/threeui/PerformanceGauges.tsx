// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type PerformanceGaugesProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Performance Gauges pattern, canvas-lite/token re-implementation. Canvas-lite "gauges" draw mode (v20.4 refinement): token colours only,
 *  DPR capped at 1.5, area-scaled particle cap, single-rAF loop that pauses
 *  offscreen and when the tab is hidden, delta-time clock (no jump on resume),
 *  reduced-motion renders one static frame, canvas never intercepts clicks. */
export function PerformanceGauges({ heading, description, className }: PerformanceGaugesProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rnd = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
    let raf = 0, running = false, visible = true, last = 0, t = 0;
    let cols: string[] = [], primary = "currentColor", foreground = "currentColor";
    const readTokens = () => {
      const st = getComputedStyle(canvas);
      const get = (v: string) => st.getPropertyValue(v).trim();
      primary = get("--primary") || "currentColor";
      foreground = get("--foreground") || primary;
      cols = [primary, get("--chart-1") || primary, get("--chart-2") || primary,
              get("--chart-3") || primary, get("--chart-4") || primary].filter(Boolean);
    };
    readTokens();
    const draw = (now: number) => {
      raf = 0;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) { if (running) raf = requestAnimationFrame(draw); return; }
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      if (last) t += Math.min(0.05, (now - last) / 1000); // clamped delta: pause-safe
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const n = Math.max(24, Math.min(90, Math.round((w * h) / 9000))); // area-scaled cap

      const count = 3, gw = w / count;
      for (let g = 0; g < count; g++) {
        const cx = gw * g + gw / 2, cy = h * 0.56, R = Math.min(gw, h) * 0.34;
        const value = 0.5 + 0.42 * Math.sin(t * (0.5 + g * 0.23) + g * 2.2);
        ctx.strokeStyle = foreground; ctx.globalAlpha = 0.25; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
        ctx.strokeStyle = cols[g % cols.length]; ctx.globalAlpha = 0.95; ctx.lineCap = "round";
        ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * 0.75, Math.PI * (0.75 + value * 1.5)); ctx.stroke();
        const na = Math.PI * (0.75 + value * 1.5); // needle with eased value
        ctx.strokeStyle = foreground; ctx.lineWidth = 2; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(na) * R * 0.78, cy + Math.sin(na) * R * 0.78); ctx.stroke();
        ctx.fillStyle = primary; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.lineCap = "butt";
      ctx.globalAlpha = 1;
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; last = 0; if (!raf) raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    if (reduced) { raf = requestAnimationFrame(draw); }
    else {
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { readTokens(); start(); } else stop(); });
      io.observe(canvas);
      const onVis = () => { if (document.hidden) stop(); else { readTokens(); start(); } };
      document.addEventListener("visibilitychange", onVis);
      start();
      return () => { stop(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
    }
    return () => cancelAnimationFrame(raf);
  }, []);
  return (<section className={cn("relative flex min-h-[22rem] items-center overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    <div className="relative mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 text-pretty text-muted-foreground">{description}</p> : null}
    </div></section>);
}
export default PerformanceGauges;

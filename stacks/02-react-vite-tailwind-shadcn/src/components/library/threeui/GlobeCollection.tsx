// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type GlobeCollectionProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Globe Collection pattern, canvas-lite/token re-implementation. Canvas-lite "globe" draw mode (v20.4 refinement): token colours only,
 *  DPR capped at 1.5, area-scaled particle cap, single-rAF loop that pauses
 *  offscreen and when the tab is hidden, delta-time clock (no jump on resume),
 *  reduced-motion renders one static frame, canvas never intercepts clicks. */
export function GlobeCollection({ heading, description, className }: GlobeCollectionProps) {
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

      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.4, rot = t * 0.25;
      ctx.strokeStyle = primary; ctx.lineWidth = 1;
      for (let i = 0; i < 7; i++) { // latitudes
        const lat = -0.75 + i * 0.25, y = cy + lat * R, rx = R * Math.sqrt(Math.max(0, 1 - lat * lat));
        ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(cx, y, rx, rx * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < 9; i++) { // longitudes sweep with rotation
        const a = rot + (i / 9) * Math.PI, rx = Math.abs(Math.cos(a)) * R;
        ctx.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(a));
        ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(rx, 0.5), R, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < n; i++) { // surface points, back hemisphere dimmed
        const lon = rnd(i) * Math.PI * 2 + rot, lat = (rnd(i, 1) - 0.5) * 1.7;
        const x = cx + Math.cos(lat) * Math.sin(lon) * R, y = cy + Math.sin(lat) * R;
        ctx.fillStyle = cols[i % cols.length];
        ctx.globalAlpha = Math.cos(lon) > 0 ? 0.9 : 0.15;
        ctx.beginPath(); ctx.arc(x, y, 1.4 + rnd(i, 2) * 1.6, 0, Math.PI * 2); ctx.fill();
      }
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
export default GlobeCollection;

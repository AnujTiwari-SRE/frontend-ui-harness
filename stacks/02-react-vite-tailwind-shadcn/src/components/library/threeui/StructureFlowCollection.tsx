// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type StructureFlowCollectionProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Structure Flow Collection pattern, canvas-lite/token re-implementation. Canvas-lite "network" draw mode (v20.4 refinement): token colours only,
 *  DPR capped at 1.5, area-scaled particle cap, single-rAF loop that pauses
 *  offscreen and when the tab is hidden, delta-time clock (no jump on resume),
 *  reduced-motion renders one static frame, canvas never intercepts clicks. */
export function StructureFlowCollection({ heading, description, className }: StructureFlowCollectionProps) {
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

      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < n; i++) {
        pts.push({ x: rnd(i) * w + Math.sin(t * (0.2 + rnd(i, 1) * 0.4) + i) * 26,
                   y: rnd(i, 2) * h + Math.cos(t * (0.16 + rnd(i, 3) * 0.35) + i * 1.3) * 20 });
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          ctx.strokeStyle = primary; ctx.globalAlpha = 0.34 * (1 - Math.sqrt(d2) / 130);
          ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
        }
      }
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 1.6 + rnd(i, 4) * 2, 0, Math.PI * 2); ctx.fill();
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
export default StructureFlowCollection;

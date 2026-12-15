// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type WireframeFormsProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Wireframe Forms pattern, canvas-lite/token re-implementation. Canvas-lite "wireframe" draw mode (v20.4 refinement): token colours only,
 *  DPR capped at 1.5, area-scaled particle cap, single-rAF loop that pauses
 *  offscreen and when the tab is hidden, delta-time clock (no jump on resume),
 *  reduced-motion renders one static frame, canvas never intercepts clicks. */
export function WireframeForms({ heading, description, className }: WireframeFormsProps) {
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

      const cx = w / 2, cy = h / 2, S = Math.min(w, h) * 0.26;
      const rotY = t * 0.55, rotX = 0.5 + Math.sin(t * 0.3) * 0.18;
      const verts: [number, number, number][] = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) verts.push([sx, sy, sz]);
      const proj = verts.map(([x, y, z]) => {
        const x1 = x * Math.cos(rotY) + z * Math.sin(rotY);
        const z1 = -x * Math.sin(rotY) + z * Math.cos(rotY);
        const y1 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
        const scale = 3.2 / (3.2 + z2 * 0.55);
        return { x: cx + x1 * S * scale, y: cy + y1 * S * scale, z: z2 };
      });
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
        const diff = [0, 1, 2].filter((k) => verts[i][k] !== verts[j][k]).length;
        if (diff !== 1) continue;
        ctx.strokeStyle = primary; ctx.globalAlpha = 0.35 + 0.3 * (1 - (proj[i].z + 1.6) / 3.2);
        ctx.beginPath(); ctx.moveTo(proj[i].x, proj[i].y); ctx.lineTo(proj[j].x, proj[j].y); ctx.stroke();
      }
      for (const p of proj) {
        ctx.fillStyle = cols[1]; ctx.globalAlpha = 0.95;
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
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
export default WireframeForms;

// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type CursorMagneticRingProps = { heading: string; description?: string; className?: string };
/** Magnetic cursor ring: a spring-lagged ring chases the pointer, stretches along its velocity, leaves echo rings, and swells over interactive elements.
 *  Pointer is tracked on the section; the canvas itself is pointer-events-none
 *  so clicks and text selection are never blocked. Mouse/pen only — touch and
 *  coarse pointers get the ambient idle motion, reduced-motion one static
 *  frame. DPR capped at 1.5, effects capped, single-rAF loop pausing offscreen
 *  and when hidden, all listeners removed on unmount. */
export function CursorMagneticRing({ heading, description, className }: CursorMagneticRingProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const section = canvas.parentElement; if (!section) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
    // Smoothed pointer: tx/ty are targets, x/y chase them with lerp in draw().
    const pointer = { x: -999, y: -999, tx: -999, ty: -999, active: false, down: false, speed: 0, hot: false };
    const events: { x: number; y: number; vx: number; vy: number; down: boolean }[] = [];
    let prevX = -999, prevY = -999;
    const onMove = (e: PointerEvent) => {
      if (coarse || (e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      pointer.tx = x; pointer.ty = y; pointer.active = true;
      pointer.hot = !!(e.target as HTMLElement | null)?.closest?.("a,button,[role='button']");
      const vx = prevX < -100 ? 0 : x - prevX, vy = prevY < -100 ? 0 : y - prevY;
      pointer.speed = Math.hypot(vx, vy);
      if (events.length < 240) events.push({ x, y, vx, vy, down: false });
      prevX = x; prevY = y;
    };
    const onDown = (e: PointerEvent) => {
      if (coarse || (e.pointerType !== "mouse" && e.pointerType !== "pen")) return;
      const r = canvas.getBoundingClientRect();
      pointer.down = true;
      if (events.length < 240) events.push({ x: e.clientX - r.left, y: e.clientY - r.top, vx: 0, vy: 0, down: true });
    };
    const onUp = () => { pointer.down = false; };
    const onLeave = () => { pointer.active = false; prevX = -999; prevY = -999; };
    const echoes: { x: number; y: number; life: number }[] = [];
    let ringR = 22, echoAcc = 0, lastX = -999, lastY = -999;
    const draw = (now: number) => {
      raf = 0;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) { if (running) raf = requestAnimationFrame(draw); return; }
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now; t += reduced ? 0 : dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (!pointer.active) { // ambient idle path until the pointer arrives
        pointer.tx = w / 2 + Math.cos(t * 0.45) * w * 0.24;
        pointer.ty = h / 2 + Math.sin(t * 0.7) * h * 0.26;
      }
      if (pointer.x < -100) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
      const chase = reduced ? 1 : 1 - Math.pow(0.0018, dt); // frame-rate independent lerp
      pointer.x += (pointer.tx - pointer.x) * chase;
      pointer.y += (pointer.ty - pointer.y) * chase;
      events.splice(0);
      const vx = lastX < -100 ? 0 : (pointer.x - lastX) / Math.max(dt, 0.001);
      const vy = lastY < -100 ? 0 : (pointer.y - lastY) / Math.max(dt, 0.001);
      lastX = pointer.x; lastY = pointer.y;
      const speed = Math.hypot(vx, vy);
      const targetR = pointer.down ? 15 : pointer.hot ? 36 : 22 + Math.min(10, speed / 90);
      ringR += (targetR - ringR) * (1 - Math.pow(0.0005, dt)); // springy radius
      echoAcc += dt;
      if (!reduced && echoAcc > 0.09 && echoes.length < 14) {
        echoAcc = 0; echoes.push({ x: pointer.x, y: pointer.y, life: 0 });
      }
      for (let i = echoes.length - 1; i >= 0; i--) {
        const e = echoes[i]; e.life += dt;
        if (e.life > 0.55) { echoes.splice(i, 1); continue; }
        const p = e.life / 0.55;
        ctx.strokeStyle = primary; ctx.lineWidth = 1.2;
        ctx.globalAlpha = (1 - p) * 0.35;
        ctx.beginPath(); ctx.arc(e.x, e.y, ringR * (0.7 + p * 0.9), 0, Math.PI * 2); ctx.stroke();
      }
      const stretch = Math.min(0.45, speed / 1600); // velocity squash-and-stretch
      ctx.save();
      ctx.translate(pointer.x, pointer.y);
      ctx.rotate(Math.atan2(vy, vx));
      ctx.strokeStyle = primary; ctx.lineWidth = 2; ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.ellipse(0, 0, ringR * (1 + stretch), ringR * (1 - stretch * 0.55), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = cols[1] || primary; ctx.lineWidth = 1; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(0, 0, ringR * 0.72 * (1 + stretch), ringR * 0.72 * (1 - stretch * 0.55), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = primary; ctx.globalAlpha = 1; // centre dot tracks tightly
      ctx.beginPath(); ctx.arc(pointer.tx, pointer.ty, pointer.down ? 4 : 3, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; last = 0; if (!raf) raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    if (reduced) { raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf); }
    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { readTokens(); start(); } else stop(); });
    io.observe(canvas);
    const onVis = () => { if (document.hidden) stop(); else { readTokens(); start(); } };
    document.addEventListener("visibilitychange", onVis);
    start();
    return () => {
      stop(); io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      section.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return (<section className={cn("relative flex min-h-[24rem] items-center overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    <div className="relative mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 text-pretty text-muted-foreground">{description}</p> : null}
    </div></section>);
}
export default CursorMagneticRing;

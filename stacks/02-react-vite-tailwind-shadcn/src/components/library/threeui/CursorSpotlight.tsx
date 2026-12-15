// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type CursorSpotlightProps = { heading: string; description?: string; className?: string };
/** Cursor spotlight: a soft token-coloured light follows the pointer with lag, brightening a dot grid inside its falloff radius.
 *  Pointer is tracked on the section; the canvas itself is pointer-events-none
 *  so clicks and text selection are never blocked. Mouse/pen only — touch and
 *  coarse pointers get the ambient idle motion, reduced-motion one static
 *  frame. DPR capped at 1.5, effects capped, single-rAF loop pausing offscreen
 *  and when hidden, all listeners removed on unmount. */
export function CursorSpotlight({ heading, description, className }: CursorSpotlightProps) {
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
    let glowR = 0;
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
      const targetR = Math.min(w, h) * (pointer.down ? 0.34 : 0.46);
      glowR += ((reduced ? targetR : targetR * (1 + Math.sin(t * 1.3) * 0.04)) - glowR) * (reduced ? 1 : 1 - Math.pow(0.001, dt));
      const gap = 26;
      for (let gy = gap / 2; gy < h; gy += gap) for (let gx = gap / 2; gx < w; gx += gap) {
        const d = Math.hypot(gx - pointer.x, gy - pointer.y);
        const lit = Math.max(0, 1 - d / Math.max(glowR, 1));
        ctx.fillStyle = lit > 0.45 ? primary : foreground;
        ctx.globalAlpha = 0.1 + lit * lit * 0.85;
        ctx.beginPath(); ctx.arc(gx, gy, 1.1 + lit * 2.1, 0, Math.PI * 2); ctx.fill();
      }
      const grad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, Math.max(glowR, 1));
      grad.addColorStop(0, "color-mix(in oklch, " + primary + " 30%, transparent)");
      grad.addColorStop(0.55, "color-mix(in oklch, " + primary + " 12%, transparent)");
      grad.addColorStop(1, "color-mix(in oklch, " + primary + " 0%, transparent)");
      ctx.fillStyle = grad; ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, Math.max(glowR, 1), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = primary; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.arc(pointer.x, pointer.y, pointer.down ? 13 : 18, 0, Math.PI * 2); ctx.stroke();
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
export default CursorSpotlight;

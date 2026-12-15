// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type CursorParticleTrailProps = { heading: string; description?: string; className?: string };
/** Cursor particle trail: moving the pointer sheds capped, velocity-inheriting particles that drag, drift and fade; a press bursts.
 *  Pointer is tracked on the section; the canvas itself is pointer-events-none
 *  so clicks and text selection are never blocked. Mouse/pen only — touch and
 *  coarse pointers get the ambient idle motion, reduced-motion one static
 *  frame. DPR capped at 1.5, effects capped, single-rAF loop pausing offscreen
 *  and when hidden, all listeners removed on unmount. */
export function CursorParticleTrail({ heading, description, className }: CursorParticleTrailProps) {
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
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; c: number };
    const parts: P[] = [];
    let hue = 0, idleAcc = 0;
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
      for (const ev of events.splice(0)) {
        const burst = ev.down ? 26 : Math.min(6, 1 + Math.floor(Math.hypot(ev.vx, ev.vy) / 9));
        for (let i = 0; i < burst && parts.length < 160; i++) {
          const a = Math.random() * Math.PI * 2, sp = ev.down ? 40 + Math.random() * 130 : Math.random() * 26;
          parts.push({ x: ev.x, y: ev.y,
            vx: ev.vx * 2.2 + Math.cos(a) * sp, vy: ev.vy * 2.2 + Math.sin(a) * sp - 14,
            life: 0, max: 0.7 + Math.random() * 0.9, r: 1.2 + Math.random() * 2.6, c: hue++ });
        }
      }
      if (!pointer.active && !reduced) { // idle emitter keeps the stage alive
        idleAcc += dt;
        if (idleAcc > 0.05 && parts.length < 160) {
          idleAcc = 0;
          parts.push({ x: pointer.x, y: pointer.y, vx: (Math.random() - 0.5) * 22,
            vy: -12 - Math.random() * 22, life: 0, max: 1 + Math.random(), r: 1.2 + Math.random() * 2.2, c: hue++ });
        }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.life += dt;
        if (p.life >= p.max) { parts.splice(i, 1); continue; }
        const drag = Math.pow(0.12, dt);
        p.vx *= drag; p.vy = p.vy * drag - 26 * dt; // gentle buoyancy
        p.x += p.vx * dt; p.y += p.vy * dt;
        const fade = Math.sin((p.life / p.max) * Math.PI);
        ctx.fillStyle = cols[p.c % cols.length];
        ctx.globalAlpha = fade * 0.85;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + fade * 0.6), 0, Math.PI * 2); ctx.fill();
      }
      if (reduced) { // static constellation ring
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(w / 2 + Math.cos(a) * Math.min(w, h) * 0.3, h / 2 + Math.sin(a) * Math.min(w, h) * 0.3, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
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
export default CursorParticleTrail;

// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type TiltStageItem = { title: string; detail: string };
export type TiltStageProps = { heading: string; description?: string; items?: TiltStageItem[]; className?: string };
/** Pointer tilt stage: the card stage rotates toward the pointer with lerped
 *  rotateX/rotateY and a token glare that follows it; mouse/pen only, keyboard
 *  and touch stay flat, reduced-motion disables tilt entirely. Scroll reveal
 *  staggers cards in with ease-out. */
export function TiltStage({ heading, description, items = [], className }: TiltStageProps) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const glare = useRef<HTMLDivElement>(null);
  const tilt = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  const [p, setP] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    let raf = 0; const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(); const vh = innerHeight;
      setP(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))); }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); cancelAnimationFrame(tilt.current.raf); }; }, []);
  const tick = () => {
    const s = tilt.current, el = stage.current; if (!el) return;
    s.x += (s.tx - s.x) * 0.12; s.y += (s.ty - s.y) * 0.12;
    el.style.transform = `perspective(1100px) rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`;
    if (Math.abs(s.tx - s.x) > 0.02 || Math.abs(s.ty - s.y) > 0.02) s.raf = requestAnimationFrame(tick);
    else s.raf = 0;
  };
  const move = (e: React.PointerEvent) => {
    const el = stage.current; if (!el || e.pointerType === "touch") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    tilt.current.tx = -ny * 7; tilt.current.ty = nx * 9;
    if (glare.current) glare.current.style.background =
      `radial-gradient(420px circle at ${(nx + 0.5) * 100}% ${(ny + 0.5) * 100}%, color-mix(in oklch, var(--primary) 16%, transparent), transparent 65%)`;
    if (!tilt.current.raf) tilt.current.raf = requestAnimationFrame(tick);
  };
  const leave = () => {
    tilt.current.tx = 0; tilt.current.ty = 0;
    if (glare.current) glare.current.style.background = "";
    if (!tilt.current.raf) tilt.current.raf = requestAnimationFrame(tick);
  };
  return (<section ref={ref} className={cn("relative overflow-hidden bg-surface px-4 py-20 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="relative mx-auto max-w-4xl">
      <h2 className="text-4xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
      {items.length ? (
      <div ref={stage} onPointerMove={move} onPointerLeave={leave}
        className="relative mt-10 rounded-2xl border border-border bg-card/60 p-4 will-change-transform sm:p-6">
        <div ref={glare} aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl" />
        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i, idx) => {
          const local = Math.min(1, Math.max(0, (p - 0.12 - idx * 0.07) / 0.25));
          const eased = 1 - Math.pow(1 - local, 3);
          return (<article key={i.title}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
          style={{ opacity: eased, transform: `translateY(${(1 - eased) * 16}px)` }}>
          <h3 className="font-semibold text-foreground">{i.title}</h3>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>); })}
        </div>
      </div>) : null}
    </div></section>);
}
export default TiltStage;

// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type SlidingTextCtaProps = { label: string; href: string; className?: string };
/** ThreeUI Community Sliding Text Cta pattern, canvas-lite/token re-implementation. Pointer-only enhancement; keyboard and touch get a plain CTA. Magnetic pull is lerped through rAF (no per-event transform snap)
 *  with a springy return on leave; mouse/pen only, reduced-motion and touch
 *  get the plain CTA. Focus ring is offset so it stays visible on any surface. */
export function SlidingTextCta({ label, href, className }: SlidingTextCtaProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const state = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  useEffect(() => () => cancelAnimationFrame(state.current.raf), []);
  const tick = () => {
    const el = ref.current, s = state.current; if (!el) return;
    s.x += (s.tx - s.x) * 0.18; s.y += (s.ty - s.y) * 0.18;
    el.style.transform = `translate(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px)`;
    if (Math.abs(s.tx - s.x) > 0.05 || Math.abs(s.ty - s.y) > 0.05) s.raf = requestAnimationFrame(tick);
    else { s.raf = 0; if (!s.tx && !s.ty) el.style.transform = ""; }
  };
  const kick = () => { if (!state.current.raf) state.current.raf = requestAnimationFrame(tick); };
  const move = (e: React.PointerEvent) => {
    const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    state.current.tx = Math.max(-10, Math.min(10, (e.clientX - r.left - r.width / 2) * 0.18));
    state.current.ty = Math.max(-7, Math.min(7, (e.clientY - r.top - r.height / 2) * 0.28));
    kick();
  };
  const leave = () => { state.current.tx = 0; state.current.ty = 0; kick(); };
  return (<a ref={ref} href={href} onPointerMove={move} onPointerLeave={leave} onBlur={leave}
    className={cn("group relative inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-[box-shadow,background-color] duration-200 will-change-transform motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background overflow-hidden", className)}>
    <span className="relative block overflow-hidden"><span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">{label}</span><span aria-hidden className="absolute inset-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0 group-focus-visible:translate-y-0 motion-reduce:hidden">{label}</span></span></a>);
}
export default SlidingTextCta;

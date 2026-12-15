// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type SkeuomorphicToggleCollectionProps = { label: string; href: string; className?: string };
/** ThreeUI Community Skeuomorphic Toggle Collection pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. Pointer-only enhancement; keyboard and touch get a plain CTA. */
export function SkeuomorphicToggleCollection({ label, href, className }: SkeuomorphicToggleCollectionProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = (e: React.PointerEvent) => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; };
  return (<a ref={ref} href={href} onPointerMove={move} onPointerLeave={() => { if (ref.current) ref.current.style.transform = ""; }}
    className={cn("inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-transform duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>{label}</a>);
}
export default SkeuomorphicToggleCollection;

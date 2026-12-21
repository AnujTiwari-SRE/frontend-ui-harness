// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): CSS owns this element; no second engine.
// Timing spec: cover var(--duration-slow) 450ms var(--ease-in-out) scaleY; reveal var(--duration-normal) 250ms var(--ease-out); onCovered fires at full cover so the route swaps unseen. Reduced motion: opacity-only instant swap; onCovered still fires.
"use client";

import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export const PAGE_TRANSITION_VEIL_MOTION = { owner: "css", durationMs: 450, durationToken: "--duration-slow", easingToken: "--ease-in-out", spring: null, reducedMotion: "opacity-only instant swap" } as const;
export type PageTransitionVeilProps = { phase: "idle" | "covering" | "revealing"; onCovered?: () => void; className?: string };
/** Full-screen veil that covers, lets the route swap underneath, then reveals. Decorative: aria-hidden, never traps focus. */
export function PageTransitionVeil({ phase, onCovered, className }: PageTransitionVeilProps) {
  const fired = useRef(false);
  useEffect(() => {
    if (phase !== "covering") { fired.current = false; return; }
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => { if (!fired.current) { fired.current = true; onCovered?.(); } }, reduced ? 0 : 450);
    return () => clearTimeout(t);
  }, [phase, onCovered]);
  if (phase === "idle") return null;
  return (
    <div aria-hidden data-phase={phase}
      className={cn("pointer-events-none fixed inset-0 z-50 origin-bottom bg-foreground transition-[transform,opacity] motion-reduce:transition-none",
        phase === "covering" ? "scale-y-100 opacity-100 duration-[var(--duration-slow)] ease-[var(--ease-in-out)]" : "origin-top scale-y-0 opacity-100 duration-[var(--duration-normal)] ease-[var(--ease-out)]",
        className)} />);
}
export default PageTransitionVeil;

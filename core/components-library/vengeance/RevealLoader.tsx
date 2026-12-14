// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type RevealLoaderProps = {
  text?: string; bars?: number; holdMs?: number;
  staggerOrder?: "left-to-right" | "right-to-left" | "center-out" | "edges-in";
  movement?: "top-down" | "bottom-up" | "fade-out" | "scale-vertical";
  onComplete?: () => void; className?: string;
};
/** Full-surface reveal loader: wordmark letters rise, then staggered bars wipe away. Unmounts when done. */
export function RevealLoader({ text = "Loading", bars = 10, holdMs = 900, staggerOrder = "left-to-right", movement = "top-down", onComplete, className }: RevealLoaderProps) {
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");
  const done = useRef(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      if (!done.current) { done.current = true; onComplete?.(); }
      return;
    }
    const out = setTimeout(() => setPhase("out"), holdMs);
    const end = setTimeout(() => {
      setPhase("done");
      if (!done.current) { done.current = true; onComplete?.(); }
    }, holdMs + bars * 70 + 650);
    return () => { clearTimeout(out); clearTimeout(end); };
  }, [holdMs, bars, onComplete]);
  if (phase === "done") return null;
  const delayFor = (i: number) => {
    const mid = (bars - 1) / 2;
    if (staggerOrder === "right-to-left") return (bars - 1 - i) * 70;
    if (staggerOrder === "center-out") return Math.abs(i - mid) * 70;
    if (staggerOrder === "edges-in") return (mid - Math.abs(i - mid)) * 70;
    return i * 70;
  };
  const barStyle = (i: number) => ({
    transitionDelay: `${delayFor(i)}ms`,
    transform: phase === "out"
      ? movement === "bottom-up" ? "translateY(-100%)" : movement === "scale-vertical" ? "scaleY(0)" : movement === "fade-out" ? "none" : "translateY(100%)"
      : "none",
    opacity: phase === "out" && movement === "fade-out" ? 0 : 1,
  });
  return (
    <div role="status" aria-label={text} className={cn("absolute inset-0 z-50 flex overflow-hidden", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <div key={i} aria-hidden className="h-full flex-1 bg-foreground transition-[transform,opacity] duration-500 ease-in-out motion-reduce:transition-none" style={barStyle(i)} />
      ))}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <p className={cn("flex overflow-hidden text-5xl font-semibold uppercase leading-none tracking-tight text-background transition-opacity duration-300 motion-reduce:transition-none sm:text-7xl",
          phase === "out" && "opacity-0")}>
          {Array.from(text).map((ch, i) => (
            <span key={i} className="inline-block transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transitionDelay: `${i * 45}ms`, transform: phase === "in" ? "translateY(0)" : "translateY(110%)" }}>
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>
      </div>
      <span className="sr-only">{text}</span>
    </div>
  );
}
export default RevealLoader;

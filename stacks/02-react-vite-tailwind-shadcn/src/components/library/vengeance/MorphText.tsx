// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type MorphTextProps = { words?: string[]; interval?: number; className?: string };
/** Words blur-morph into each other (gooey crossfade with scale). */
export function MorphText({ words = ["Design", "Build", "Ship"], interval = 2600, className }: MorphTextProps) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");
  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cycle = setInterval(() => {
      setPhase("out");
      setTimeout(() => { setIndex((i) => (i + 1) % words.length); setPhase("in"); }, 450);
    }, interval);
    return () => clearInterval(cycle);
  }, [words, interval]);
  return (
    <span className={cn("inline-grid align-baseline font-semibold text-foreground", className)} aria-live="polite">
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden={i !== index}
          className={cn("col-start-1 row-start-1 whitespace-nowrap transition-[opacity,transform,filter] duration-500 ease-out motion-reduce:transition-none",
            i !== index && "invisible",
            i === index && phase === "out" && "scale-110 opacity-0 blur-md",
            i === index && phase === "in" && "scale-100 opacity-100 blur-0")}>{w}</span>
      ))}
    </span>
  );
}
export default MorphText;

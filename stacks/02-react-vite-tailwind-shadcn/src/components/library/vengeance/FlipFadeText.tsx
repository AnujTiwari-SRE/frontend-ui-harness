// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type FlipFadeTextProps = { words?: string[]; interval?: number; className?: string };
/** Rotating word that flips and fades to the next in the list. */
export function FlipFadeText({ words = ["fast", "reliable", "beautiful"], interval = 2400, className }: FlipFadeTextProps) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (words.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words, interval]);
  return (
    <span className={cn("relative inline-grid align-baseline font-semibold text-primary [perspective:500px]", className)} aria-live="polite">
      <style>{`@keyframes v-flip-fade{from{opacity:0;transform:rotateX(80deg) translateY(0.3em);filter:blur(4px)}to{opacity:1;transform:rotateX(0) translateY(0);filter:blur(0)}} @media (prefers-reduced-motion: reduce){.v-flip-fade-word{animation:none!important}}`}</style>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden={i !== index}
          className={cn("col-start-1 row-start-1 whitespace-nowrap", i === index ? "v-flip-fade-word" : "invisible")}
          style={i === index ? { animation: "v-flip-fade 550ms cubic-bezier(0.22,1,0.36,1) both" } : undefined}>{w}</span>
      ))}
    </span>
  );
}
export default FlipFadeText;

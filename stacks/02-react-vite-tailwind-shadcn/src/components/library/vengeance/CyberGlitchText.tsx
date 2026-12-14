// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type CyberGlitchTextProps = { text?: string; scrambleOnMount?: boolean; scrambleDuration?: number; className?: string };
const CHARS = "!<>-_\\/[]{}=+*^?01";
/** Scramble-decode text with chromatic glitch layers on hover; real text stays the accessible name. */
export function CyberGlitchText({ text = "Signal", scrambleOnMount = true, scrambleDuration = 40, className }: CyberGlitchTextProps) {
  const [display, setDisplay] = useState(text);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const scramble = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDisplay(text); return; }
    if (timer.current) clearInterval(timer.current);
    let iteration = 0;
    timer.current = setInterval(() => {
      setDisplay(Array.from(text).map((ch, i) => (ch === " " || i < iteration ? ch : CHARS[Math.floor(Math.random() * CHARS.length)])).join(""));
      if (iteration >= text.length) { if (timer.current) clearInterval(timer.current); setDisplay(text); }
      iteration += 1 / 3;
    }, scrambleDuration);
  }, [text, scrambleDuration]);
  useEffect(() => {
    if (scrambleOnMount) scramble(); else setDisplay(text);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [scramble, scrambleOnMount, text]);
  return (
    <span onPointerEnter={scramble}
      className={cn("group relative inline-block font-mono tracking-tight text-foreground", className)}>
      <style>{`@keyframes v-glitch-a{0%{transform:translate(-2px,0)}33%{transform:translate(2px,-1px)}66%{transform:translate(-1px,1px)}100%{transform:translate(1px,0)}} @keyframes v-glitch-b{0%{transform:translate(2px,0)}33%{transform:translate(-2px,1px)}66%{transform:translate(1px,-1px)}100%{transform:translate(-1px,0)}} @media (prefers-reduced-motion: reduce){.v-glitch-layer{display:none!important}}`}</style>
      <span aria-hidden className="v-glitch-layer pointer-events-none absolute inset-0 text-destructive opacity-0 mix-blend-screen transition-opacity duration-150 group-hover:opacity-70 motion-reduce:hidden"
        style={{ animation: "v-glitch-a 0.22s steps(2, end) infinite" }}>{display}</span>
      <span aria-hidden className="v-glitch-layer pointer-events-none absolute inset-0 text-info opacity-0 mix-blend-screen transition-opacity duration-150 group-hover:opacity-70 motion-reduce:hidden"
        style={{ animation: "v-glitch-b 0.26s steps(2, end) infinite" }}>{display}</span>
      <span aria-hidden className="relative">{display}</span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
export default CyberGlitchText;

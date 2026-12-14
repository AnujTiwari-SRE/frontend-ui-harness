// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type AsciiGlitchRippleProps = { text: string; className?: string };
const GLYPHS = "!<>-_\\/[]{}=+*^?#01";
/** Hover triggers a character-scramble wave that ripples out from the entry point. */
export function AsciiGlitchRipple({ text, className }: AsciiGlitchRippleProps) {
  const [shown, setShown] = useState(text);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const scramble = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(raf.current);
    const t0 = performance.now(), total = 650;
    const tick = (t: number) => {
      const p = (t - t0) / total;
      setShown(Array.from(text).map((ch, i) => {
        if (ch === " ") return ch;
        const settle = (i / Math.max(text.length, 1)) * 0.7 + 0.3;
        return p >= settle ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join(""));
      if (p < 1) raf.current = requestAnimationFrame(tick); else setShown(text);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return (
    <span tabIndex={0} onPointerEnter={scramble} onFocus={scramble} aria-label={text}
      className={cn("inline-block cursor-default font-mono font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
export default AsciiGlitchRipple;

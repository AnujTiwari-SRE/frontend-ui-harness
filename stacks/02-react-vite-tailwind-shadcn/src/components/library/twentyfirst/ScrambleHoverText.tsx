// Clean-room pattern (21st.dev category: Texts). Original implementation.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export type ScrambleHoverTextProps = { text: string; className?: string };

export function ScrambleHoverText({ text, className }: ScrambleHoverTextProps) {
  const [display, setDisplay] = useState(text);
  const frame = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  useEffect(() => () => { if (frame.current) window.cancelAnimationFrame(frame.current); }, []);
  const scramble = () => {
    if (reduceMotion) return;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 450);
      const settled = Math.floor(progress * text.length);
      setDisplay(text.split("").map((char, i) =>
        i < settled || char === " " ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
      ).join(""));
      if (progress < 1) frame.current = window.requestAnimationFrame(tick);
      else setDisplay(text);
    };
    if (frame.current) window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(tick);
  };
  return (
    <span aria-label={text} onMouseEnter={scramble} onFocus={scramble}
      className={cn("font-mono tracking-wide text-foreground", className)}>
      <span aria-hidden>{display}</span>
    </span>
  );
}
export default ScrambleHoverText;

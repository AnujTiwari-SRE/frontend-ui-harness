// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";
export type LiquidTextProps = { text: string; className?: string };
/** Headline whose letters swell and drift like fluid near the pointer. */
export function LiquidText({ text, className }: LiquidTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [x, setX] = useState<number | null>(null);
  const reduced = useRef(false);
  useEffect(() => { reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches; }, []);
  const move = (e: PointerEvent) => {
    if (reduced.current) return;
    const r = ref.current?.getBoundingClientRect();
    if (r) setX((e.clientX - r.left) / r.width);
  };
  const chars = Array.from(text);
  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={() => setX(null)} aria-label={text}
      className={cn("inline-block cursor-default font-semibold text-foreground", className)}>
      {chars.map((ch, i) => {
        const center = chars.length > 1 ? i / (chars.length - 1) : 0.5;
        const d = x === null ? 1 : Math.abs(center - x);
        const swell = Math.max(0, 1 - d * 3.2);
        return (
          <span key={i} aria-hidden className="inline-block transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `translateY(${-swell * 0.14}em) scale(${1 + swell * 0.28}, ${1 + swell * 0.42})`, color: swell > 0.55 ? "var(--primary)" : undefined }}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </span>
  );
}
export default LiquidText;

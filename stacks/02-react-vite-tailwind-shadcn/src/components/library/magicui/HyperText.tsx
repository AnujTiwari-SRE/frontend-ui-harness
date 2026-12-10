import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
export type HyperTextProps = { text: string; className?: string; duration?: number };
export function HyperText({ text, className, duration = 700 }: HyperTextProps) {
  const [out, setOut] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const runRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const run = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOut(text); return; }
    if (runRef.current) clearInterval(runRef.current);
    const start = performance.now();
    runRef.current = setInterval(() => {
      const p = (performance.now() - start) / duration;
      if (p >= 1) { setOut(text); if (runRef.current) clearInterval(runRef.current); return; }
      const settled = Math.floor(p * text.length);
      setOut(text.split("").map((ch, i) => (ch === " " || i < settled ? ch : CHARS[Math.floor(Math.random() * CHARS.length)] ?? ch)).join(""));
    }, 32);
  };
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { run(); io.disconnect(); } }, { threshold: 0.4 }); io.observe(el); return () => { io.disconnect(); if (runRef.current) clearInterval(runRef.current); }; }, [text]);
  return <span ref={ref} onPointerEnter={run} className={cn("font-mono tracking-tight", className)}>{out}</span>;
}
export default HyperText;

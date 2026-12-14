import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type ScrollTextRevealProps = { text: string; className?: string; as?: "p" | "h2" };
export function ScrollTextReveal({ text, className }: ScrollTextRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(/\s+/).filter(Boolean);
  useEffect(() => {
    const onScroll = () => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); const total = window.innerHeight * 0.85 - window.innerHeight * 0.25; const p = (window.innerHeight * 0.85 - r.top) / Math.max(total, 1); setProgress(Math.min(Math.max(p, 0), 1)); };
    onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  return (
    <p ref={ref} className={cn("text-xl leading-relaxed font-medium text-foreground sm:text-2xl", className)}>
      {words.map((w, i) => { const on = progress * words.length > i; return (<span key={i} className="transition-opacity duration-300 motion-reduce:transition-none" style={{ opacity: on ? 1 : 0.18 }}>{w}{i < words.length - 1 ? " " : ""}</span>); })}
    </p>
  );
}
export default ScrollTextReveal;

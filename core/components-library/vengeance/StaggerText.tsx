// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type StaggerTextProps = { text: string; by?: "letter" | "word"; delay?: number; className?: string; once?: boolean };
/** Letters or words rise in with a stagger when scrolled into view. */
export function StaggerText({ text, by = "word", delay = 60, className, once = true }: StaggerTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVisible(true); return; }
    const io = new IntersectionObserver((entries) => {
      setVisible(entries[0].isIntersecting);
      if (entries[0].isIntersecting && once) io.disconnect();
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  const parts = by === "word" ? text.split(" ") : Array.from(text);
  return (
    <span ref={ref} aria-label={text} className={cn("inline-block font-semibold text-foreground", className)}>
      {parts.map((part, i) => (
        <span key={i} aria-hidden className={cn("inline-block transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
          visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0")}
          style={{ transitionDelay: `${i * delay}ms` }}>
          {part === " " ? "\u00A0" : part}{by === "word" && i < parts.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}
export default StaggerText;

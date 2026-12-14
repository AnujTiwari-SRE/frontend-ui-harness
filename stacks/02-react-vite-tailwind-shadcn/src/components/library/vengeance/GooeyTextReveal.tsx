// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type GooeyTextRevealProps = { text: string; mode?: "load" | "scroll" | "scrub"; className?: string };
/** Line-aware gooey blur reveal: words un-blur and settle, on load, on scroll into view, or scrubbed by scroll. */
export function GooeyTextReveal({ text, mode = "scroll", className }: GooeyTextRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(mode === "load" ? 0 : 0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    if (mode === "load") {
      const t0 = performance.now(); let raf = 0;
      const tick = (t: number) => { const p = Math.min((t - t0) / 1400, 1); setProgress(p); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf);
    }
    if (mode === "scrub") {
      const onScroll = () => {
        const r = el.getBoundingClientRect();
        const p = 1 - Math.min(Math.max((r.top - window.innerHeight * 0.25) / (window.innerHeight * 0.6), 0), 1);
        setProgress(p);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
    const io = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(); let raf = 0;
      const tick = (t: number) => { const p = Math.min((t - t0) / 1400, 1); setProgress(p); if (p < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);
  const words = text.split(" ");
  return (
    <p ref={ref} aria-label={text} className={cn("font-semibold leading-snug text-foreground", className)}>
      {words.map((w, i) => {
        const local = Math.min(Math.max(progress * words.length - i, 0), 1);
        return (
          <span key={i} aria-hidden className="inline-block"
            style={{ opacity: 0.12 + local * 0.88, filter: `blur(${(1 - local) * 9}px)`, transform: `translateY(${(1 - local) * 0.35}em) scale(${0.92 + local * 0.08})` }}>
            {w}{i < words.length - 1 ? "\u00A0" : ""}
          </span>
        );
      })}
    </p>
  );
}
export default GooeyTextReveal;

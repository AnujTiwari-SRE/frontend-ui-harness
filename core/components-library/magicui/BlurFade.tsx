import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type BlurFadeProps = { children: ReactNode; className?: string; delay?: number; yOffset?: number; once?: boolean };
export function BlurFade({ children, className, delay = 0, yOffset = 10, once = true }: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((entries) => { const v = entries[0]?.isIntersecting ?? false; if (v) setShown(true); else if (!once) setShown(false); }, { threshold: 0.2 });
    io.observe(el); return () => io.disconnect();
  }, [once]);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div ref={ref} className={cn(className)} style={{ opacity: shown || reduced ? 1 : 0, transform: shown || reduced ? "translateY(0)" : `translateY(${yOffset}px)`, filter: shown || reduced ? "blur(0px)" : "blur(6px)", transition: `opacity 550ms var(--ease-out) ${delay}ms, transform 550ms var(--ease-out) ${delay}ms, filter 550ms var(--ease-out) ${delay}ms` }}>{children}</div>
  );
}
export default BlurFade;

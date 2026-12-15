// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type AudioWordmarkProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Audio Wordmark pattern, canvas-lite/token re-implementation. Words reveal once on entry with capped stagger, blur-to-sharp and
 *  an ease-out curve; the heading keeps one accessible name (spans aria-hidden),
 *  reduced-motion shows the settled text immediately. */
export function AudioWordmark({ heading, description, className }: AudioWordmarkProps) {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const words = heading.split(" ");
  return (<section className={cn("bg-background px-4 py-20 sm:px-6 lg:px-8", className)}>
    <div className="mx-auto max-w-3xl text-center">
    <div aria-hidden className="mb-6 flex items-end justify-center gap-1">{[0.5,0.9,0.65,1,0.75,0.45,0.85].map((v, i) => (<span key={i} className="w-1 rounded-full bg-primary motion-safe:animate-pulse" style={{ height: `${v * 26}px`, animationDelay: `${i * 130}ms` }} />))}</div>
    <h2 ref={ref} aria-label={heading} className="text-4xl font-semibold tracking-tight text-balance text-foreground uppercase tracking-[0.22em]">
      {words.map((w, i) => (<span key={i} aria-hidden
        className="inline-block transition-[opacity,transform,filter] duration-700 motion-reduce:transition-none"
        style={{ opacity: shown ? 1 : 0, filter: shown ? "blur(0)" : "blur(6px)",
          transform: shown ? "none" : "translateY(0.4em)",
          transitionDelay: `${Math.min(i, 10) * 65}ms`,
          transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)" }}>{w}{i < words.length - 1 ? "\u00a0" : ""}</span>))}</h2>
    {description ? <p className="mt-4 text-pretty text-muted-foreground transition-opacity duration-700 motion-reduce:transition-none"
      style={{ opacity: shown ? 1 : 0, transitionDelay: `${Math.min(words.length, 10) * 65 + 120}ms` }}>{description}</p> : null}
    </div></section>);
}
export default AudioWordmark;

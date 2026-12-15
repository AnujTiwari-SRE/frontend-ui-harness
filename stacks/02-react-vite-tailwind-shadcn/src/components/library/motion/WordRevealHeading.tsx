// Motion core pattern, re-implemented token-only (MIT, github.com/motiondivision/motion; Motion+ omitted).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type WordRevealHeadingProps = { heading: string; description?: string; className?: string };
/** Headline words settle in sequence, once. */
export function WordRevealHeading({ heading, description, className }: WordRevealHeadingProps) {
  const [shown, setShown] = useState(false); const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect(); }, []);
  return (<section className={cn("bg-background px-4 py-20 sm:px-6 lg:px-8", className)}>
    <div className="mx-auto max-w-3xl text-center">
    <h2 ref={ref} aria-label={heading} className="text-4xl font-semibold tracking-tight text-balance text-foreground">
      {heading.split(" ").map((w, i) => (<span key={i} aria-hidden
        className="inline-block transition-[opacity,transform] duration-500 motion-reduce:transition-none"
        style={{ opacity: shown ? 1 : 0, transform: shown ? "none" : "translateY(0.35em)", transitionDelay: `${i * 60}ms` }}>{w}{" "}</span>))}</h2>
    {description ? <p className="mt-4 text-pretty text-muted-foreground">{description}</p> : null}
    </div></section>);
}
export default WordRevealHeading;

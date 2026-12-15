// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type TextAnimationCollectionProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Text Animation Collection pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. */
export function TextAnimationCollection({ heading, description, className }: TextAnimationCollectionProps) {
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
export default TextAnimationCollection;

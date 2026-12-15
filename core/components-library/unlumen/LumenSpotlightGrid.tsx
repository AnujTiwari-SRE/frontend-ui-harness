// Generic luminous interaction pattern, original code. Unlumen components are NOT ported (licence page bans kit redistribution despite MIT repo); distilled generic idea only.
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type LumenSpotlightGridItem = { title: string; detail: string };
export type LumenSpotlightGridProps = { heading: string; description?: string; items?: LumenSpotlightGridItem[]; className?: string };
/** Grid cells light under the pointer. Transform/opacity only; reduced-motion renders the settled state. */
export function LumenSpotlightGrid({ heading, description, items = [], className }: LumenSpotlightGridProps) {
  const ref = useRef<HTMLElement>(null); const [p, setP] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setP(1); return; }
    let raf = 0; const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect(); const vh = innerHeight;
      setP(Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))); }); };
    on(); addEventListener("scroll", on, { passive: true });
    return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); }; }, []);
  return (<section ref={ref} className={cn("relative overflow-hidden bg-surface px-4 py-20 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-primary-subtle"
      style={{ transform: `translateY(${(p - 0.5) * 32}px)`, opacity: 0.35 + p * 0.4 }} />
    <div className="relative mx-auto max-w-4xl">
      <h2 className="text-4xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
      {items.length ? <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i, idx) => (<article key={i.title}
          className="rounded-xl border border-border bg-card p-5 transition-[opacity,transform] duration-500 motion-reduce:transition-none"
          style={{ opacity: p > 0.15 + idx * 0.08 ? 1 : 0, transform: p > 0.15 + idx * 0.08 ? "none" : "translateY(14px)" }}>
          <h3 className="font-semibold text-foreground">{i.title}</h3>
          <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>))}
      </div> : null}
    </div></section>);
}
export default LumenSpotlightGrid;

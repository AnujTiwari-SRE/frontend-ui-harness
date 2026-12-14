// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { Pause, Play, Code2, Gauge, ShieldCheck, Rocket } from "lucide-react";
import { cn } from "../../../lib/utils";
export type ServicePanel = { title: string; body: string; metric: string; metricLabel: string };
export type ResearchBentoGridProps = { services?: ServicePanel[]; className?: string };
const defaults: ServicePanel[] = [
  { title: "Product engineering", body: "Design to deployment, one accountable team.", metric: "40+", metricLabel: "launches shipped" },
  { title: "Performance audits", body: "Measured budgets, fixed in order of impact.", metric: "2.1x", metricLabel: "median speed-up" },
  { title: "Security reviews", body: "Threat models and fixes, not just findings.", metric: "0", metricLabel: "critical issues left open" },
];
const icons = [Code2, Gauge, ShieldCheck, Rocket];
/** Developer-service bento with rotating highlight, pause control and metric panels. */
export function ResearchBentoGrid({ services = defaults, className }: ResearchBentoGridProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % services.length), 3200);
    return () => clearInterval(id);
  }, [paused, services.length]);
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-base font-semibold text-foreground">What we do</h3>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Resume highlight rotation" : "Pause highlight rotation"}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring">
          {paused ? <Play aria-hidden className="h-3.5 w-3.5" /> : <Pause aria-hidden className="h-3.5 w-3.5" />}
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {services.map((s, i) => {
          const Icon = icons[i % icons.length];
          const isActive = active === i;
          return (
            <article key={s.title} onPointerEnter={() => setActive(i)}
              className={cn("rounded-[var(--radius-card)] border bg-card p-5 shadow-xs transition-[border-color,transform] duration-300 motion-reduce:transition-none",
                isActive ? "border-primary-border md:-translate-y-1" : "border-border")}>
              <Icon aria-hidden className={cn("h-6 w-6 transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
              <h4 className="mt-3 text-sm font-semibold text-card-foreground">{s.title}</h4>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              <p className="mt-4 text-2xl font-semibold tabular-nums text-foreground">{s.metric}</p>
              <p className="text-xs text-muted-foreground">{s.metricLabel}</p>
              <span aria-hidden className={cn("mt-3 block h-1 w-full origin-left rounded-full bg-primary transition-[transform,opacity] duration-500 motion-reduce:transition-none", isActive ? "scale-x-100 opacity-100" : "scale-x-[0.15] opacity-30")} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
export default ResearchBentoGrid;

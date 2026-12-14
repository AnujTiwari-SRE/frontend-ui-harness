import { useEffect, useId, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type Stat = {
  /** Numeric value for the count-up; omit for non-numeric display values. */
  value?: number;
  /** Exact display string when not counting (e.g. a ratio or range). */
  display?: string;
  prefix?: string;
  suffix?: string;
  label: string;
  /** Where the number comes from — required honesty slot for proof stats. */
  source?: string;
};

export type StatsBandProps = {
  heading?: string;
  /** Grounded, caller-supplied stats only. No defaults are provided. */
  stats: Stat[];
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

function StatValue({ stat }: { stat: Stat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const final = stat.display ?? `${stat.prefix ?? ""}${(stat.value ?? 0).toLocaleString()}${stat.suffix ?? ""}`;
  useEffect(() => {
    if (!inView || stat.value === undefined || !ref.current) return;
    if (reduce) { ref.current.textContent = final; return; }
    const controls = animate(0, stat.value, {
      duration: 1.2,
      ease: [0.2, 0, 0, 1],
      onUpdate: (v) => { if (ref.current) ref.current.textContent = `${stat.prefix ?? ""}${Math.round(v).toLocaleString()}${stat.suffix ?? ""}`; },
    });
    return () => controls.stop();
  }, [inView, reduce, stat, final]);
  return <span ref={ref} className="tabular-nums">{final}</span>;
}

/**
 * Stats band with spring-eased count-up on first view. The final value
 * is server-rendered (no zero-flash, no LCP gating) and reduced motion
 * shows it immediately. Every stat should carry its source.
 */
export function StatsBand({ heading, stats, headingId, assumed = false, className }: StatsBandProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={heading ? id : undefined} aria-label={heading ? undefined : "Key figures"} data-assumed={assumed ? "stats" : undefined} className={cn("border-y border-border bg-surface text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
        {heading ? <h2 id={id} className="pb-8 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">{heading}</h2> : null}
        {assumed ? <div className="pb-8 text-center">{assumedBadge}</div> : null}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <dd className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight"><StatValue stat={stat} /></dd>
              <dt className="pt-2 text-sm font-medium text-muted-foreground">{stat.label}</dt>
              {stat.source ? <dd className="pt-1 text-xs text-muted-foreground">{stat.source}</dd> : null}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
export default StatsBand;

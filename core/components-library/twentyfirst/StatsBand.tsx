// Clean-room pattern (21st.dev category: Stats and KPIs). Original implementation.
import { useId } from "react";
import { cn } from "../../../lib/utils";

export type StatsBandProps = {
  heading?: string;
  stats: { value: string; label: string; note?: string }[];
  /** Set true while figures are placeholder content; renders the honesty badge. */
  assumed?: boolean;
  className?: string;
};

export function StatsBand({ heading, stats, assumed = false, className }: StatsBandProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Key numbers"}
      data-assumed={assumed ? "stats" : undefined}
      className={cn("bg-surface px-4 py-12 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        {heading ? <h2 id={headingId} className="text-center text-2xl font-semibold tracking-tight text-foreground">{heading}</h2> : null}
        <dl className="mt-8 grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <dd className="text-3xl font-semibold tracking-tight text-foreground tabular-nums sm:text-4xl">{stat.value}</dd>
              <dt className="mt-2 text-sm font-medium text-foreground">{stat.label}</dt>
              {stat.note ? <p className="mt-1 text-xs text-muted-foreground">{stat.note}</p> : null}
            </div>
          ))}
        </dl>
        {assumed ? <p data-assumed-badge className="mt-6 text-center text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
      </div>
    </section>
  );
}
export default StatsBand;

import { useId, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type FeatureRow = {
  eyebrow?: string;
  heading: string;
  body: string;
  points?: string[];
  link?: { label: string; href: string };
  media: ReactNode;
};

export type FeatureAlternatingRowsProps = {
  heading?: string;
  subcopy?: string;
  rows: FeatureRow[];
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Alternating feature rows: media and copy swap sides each row. Cap at
 * 3–4 rows — beyond that the rhythm reads as a template; break it with
 * a bento or ledger section instead.
 */
export function FeatureAlternatingRows({ heading, subcopy, rows, headingId, assumed = false, className }: FeatureAlternatingRowsProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={heading ? id : undefined} aria-label={heading ? undefined : "Features"} data-assumed={assumed ? "features" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        {heading ? (
          <div className="max-w-[var(--container-reading)] pb-14">
            <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
            {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
            {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
          </div>
        ) : assumed ? <div className="pb-10">{assumedBadge}</div> : null}
        <div className="space-y-20">
          {rows.map((row, i) => (
            <div key={row.heading} className="grid items-center gap-10 lg:grid-cols-2">
              <div className={cn("min-w-0", i % 2 === 1 && "lg:order-2")}>
                <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-sm">{row.media}</div>
              </div>
              <div className={cn("space-y-4", i % 2 === 1 && "lg:order-1")}>
                {row.eyebrow ? <p className="text-xs font-semibold uppercase tracking-widest text-primary">{row.eyebrow}</p> : null}
                <h3 className="font-[family-name:var(--font-display)] text-[length:var(--text-h2)] font-bold tracking-tight">{row.heading}</h3>
                <p className="max-w-xl text-base leading-7 text-muted-foreground">{row.body}</p>
                {row.points?.length ? (
                  <ul className="space-y-2">{row.points.map((p) => <li key={p} className="flex gap-2 text-sm leading-6"><Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-success" />{p}</li>)}</ul>
                ) : null}
                {row.link ? <a href={row.link.href} className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{row.link.label}<ArrowRight size={15} aria-hidden="true" className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a> : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
export default FeatureAlternatingRows;

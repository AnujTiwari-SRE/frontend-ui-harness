import { useId, type ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type ComparisonValue = boolean | string;
export type ComparisonRow = { feature: string; values: ComparisonValue[]; hint?: string };
export type ComparisonGroup = { heading: string; rows: ComparisonRow[] };

export type PricingComparisonTableProps = {
  heading: string;
  subcopy?: string;
  /** Plan names, column order. */
  plans: { name: string; cta?: { label: string; href: string }; featured?: boolean }[];
  groups: ComparisonGroup[];
  footnote?: ReactNode;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Feature comparison matrix as a real table: row headers, column
 * headers, check/dash with sr-only text (icons alone are not data).
 * Scrolls horizontally on small screens with the feature column sticky.
 */
export function PricingComparisonTable({ heading, subcopy, plans, groups, footnote, headingId, assumed = false, className }: PricingComparisonTableProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "pricing-content" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-border bg-card shadow-sm">
          <table className="w-full min-w-[40rem] border-collapse text-sm">
            <caption className="sr-only">{heading}: feature comparison by plan</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="sticky left-0 bg-card px-5 py-4 text-left font-semibold">Feature</th>
                {plans.map((plan) => (
                  <th key={plan.name} scope="col" className={cn("px-5 py-4 text-center font-semibold", plan.featured && "bg-primary-subtle")}>
                    {plan.name}
                    {plan.cta ? <a href={plan.cta.href} className="mt-2 block rounded-[var(--radius-control)] border border-border bg-card px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{plan.cta.label}</a> : null}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.heading}>
                <tr className="border-b border-border bg-surface">
                  <th scope="colgroup" colSpan={plans.length + 1} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">{group.heading}</th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.feature} className="border-b border-border last:border-b-0">
                    <th scope="row" className="sticky left-0 bg-card px-5 py-3.5 text-left font-medium">
                      {row.feature}
                      {row.hint ? <span className="block pt-0.5 text-xs font-normal text-muted-foreground">{row.hint}</span> : null}
                    </th>
                    {plans.map((plan, i) => {
                      const v = row.values[i];
                      return (
                        <td key={plan.name} className={cn("px-5 py-3.5 text-center", plan.featured && "bg-primary-subtle")}>
                          {v === true ? <><Check size={16} aria-hidden="true" className="mx-auto text-success" /><span className="sr-only">Included in {plan.name}</span></>
                            : v === false || v === undefined ? <><Minus size={16} aria-hidden="true" className="mx-auto text-muted-foreground" /><span className="sr-only">Not included in {plan.name}</span></>
                            : <span className="tabular-nums">{v}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        {footnote ? <p className="pt-6 text-xs leading-5 text-muted-foreground">{footnote}</p> : null}
      </div>
    </section>
  );
}
export default PricingComparisonTable;

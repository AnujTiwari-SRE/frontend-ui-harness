// Clean-room pattern (21st.dev categories: Pricing Sections, Tables). Original implementation.
import { useId, type ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "../../../lib/utils";

export type PricingComparisonTableProps = {
  heading: ReactNode;
  plans: { name: string; price: string; action?: { label: string; href: string } }[];
  groups: { heading: string; rows: { label: string; values: (boolean | string)[] }[] }[];
  className?: string;
};

export function PricingComparisonTable({ heading, plans, groups, className }: PricingComparisonTableProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-160 border-collapse text-left text-sm">
            <caption className="sr-only">Plan feature comparison</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-4 font-medium text-muted-foreground">Feature</th>
                {plans.map((plan) => (
                  <th key={plan.name} scope="col" className="p-4">
                    <span className="block font-medium text-foreground">{plan.name}</span>
                    <span className="block text-muted-foreground tabular-nums">{plan.price}</span>
                    {plan.action ? (
                      <a href={plan.action.href} className="mt-2 inline-block rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{plan.action.label}</a>
                    ) : null}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody key={group.heading}>
                <tr className="bg-surface">
                  <th scope="colgroup" colSpan={plans.length + 1} className="p-4 text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.heading}</th>
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <th scope="row" className="p-4 font-normal text-foreground">{row.label}</th>
                    {row.values.map((value, i) => (
                      <td key={i} className="p-4 text-muted-foreground">
                        {value === true ? (<><Check aria-hidden className="size-4 text-success" /><span className="sr-only">Included</span></>)
                          : value === false ? (<><Minus aria-hidden className="size-4" /><span className="sr-only">Not included</span></>)
                          : value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </div>
    </section>
  );
}
export default PricingComparisonTable;

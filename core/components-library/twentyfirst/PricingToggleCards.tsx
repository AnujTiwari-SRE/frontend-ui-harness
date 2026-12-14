// Clean-room pattern (21st.dev category: Pricing Sections). Original implementation.
import { useId, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type PricingPlan = {
  name: string;
  description?: string;
  monthlyPrice: string;
  yearlyPrice: string;
  features: string[];
  action: { label: string; href: string };
  highlighted?: boolean;
};
export type PricingToggleCardsProps = {
  heading: ReactNode;
  description?: string;
  plans: PricingPlan[];
  yearlyNote?: string;
  className?: string;
};

export function PricingToggleCards({ heading, description, plans, yearlyNote = "per month, billed yearly", className }: PricingToggleCardsProps) {
  const headingId = useId();
  const [yearly, setYearly] = useState(true);
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {description ? <p className="text-base text-pretty text-muted-foreground">{description}</p> : null}
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-border bg-surface p-1">
            {(["Monthly", "Yearly"] as const).map((label) => {
              const isYearly = label === "Yearly";
              const selected = yearly === isYearly;
              return (
                <button key={label} type="button" aria-pressed={selected} onClick={() => setYearly(isYearly)}
                  className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <ul className="mt-12 grid items-stretch gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <li key={plan.name} className={cn("flex flex-col rounded-xl border bg-card p-6", plan.highlighted ? "border-primary shadow-md" : "border-border shadow-xs")}>
              <h3 className="text-base font-medium text-foreground">{plan.name}</h3>
              {plan.description ? <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p> : null}
              <p className="mt-6">
                <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{yearly ? plan.yearlyPrice : plan.monthlyPrice}</span>
                <span className="ml-2 text-sm text-muted-foreground">{yearly ? yearlyNote : "per month"}</span>
              </p>
              <ul className="mt-6 flex flex-1 flex-col gap-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{feature}
                  </li>
                ))}
              </ul>
              <a href={plan.action.href}
                className={cn("mt-8 inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  plan.highlighted ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:bg-accent")}>
                {plan.action.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default PricingToggleCards;

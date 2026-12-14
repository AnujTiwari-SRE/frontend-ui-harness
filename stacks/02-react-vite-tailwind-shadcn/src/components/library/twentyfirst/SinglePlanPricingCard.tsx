// Clean-room pattern (21st.dev category: Pricing Sections). Original implementation.
import { useId } from "react";
import { Check, ShieldCheck } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SinglePlanPricingCardProps = {
  planName: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  action: { label: string; href: string };
  guaranteeNote?: string;
  className?: string;
};

export function SinglePlanPricingCard({ planName, price, period = "one-time payment", description, features, action, guaranteeNote, className }: SinglePlanPricingCardProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-xl border border-border bg-card shadow-md md:grid-cols-2">
        <div className="flex flex-col gap-4 p-6 sm:p-8">
          <h2 id={headingId} className="text-xl font-semibold tracking-tight text-foreground">{planName}</h2>
          {description ? <p className="text-sm text-pretty text-muted-foreground">{description}</p> : null}
          <p>
            <span className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{price}</span>
            <span className="ml-2 text-sm text-muted-foreground">{period}</span>
          </p>
          <a href={action.href} className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</a>
          {guaranteeNote ? (
            <p className="inline-flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck aria-hidden className="size-4 text-success" />{guaranteeNote}</p>
          ) : null}
        </div>
        <ul className="flex flex-col gap-3 border-t border-border bg-surface p-6 sm:p-8 md:border-t-0 md:border-l">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{feature}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default SinglePlanPricingCard;

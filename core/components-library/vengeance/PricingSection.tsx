// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";
export type PricingTier = { name: string; monthly: number; blurb: string; features: string[]; featured?: boolean; cta?: string };
export type PricingSectionProps = { tiers?: PricingTier[]; currency?: string; yearlyDiscount?: number; onSelect?: (tier: PricingTier, yearly: boolean) => void; className?: string };
const defaults: PricingTier[] = [
  { name: "Starter", monthly: 12, blurb: "For small teams getting going.", features: ["Up to 5 seats", "Core features", "Community support"] },
  { name: "Growth", monthly: 29, blurb: "For teams that are scaling up.", features: ["Unlimited seats", "Advanced reporting", "Priority support", "Custom roles"], featured: true },
  { name: "Scale", monthly: 79, blurb: "For larger organisations.", features: ["SSO and audit log", "Dedicated support", "99.9% uptime SLA"] },
];
function RollingPrice({ value, currency }: { value: number; currency: string }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = value; setShown(value); return; }
    const start = from.current, t0 = performance.now(); let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - t0) / 550, 1);
      const v = start + (value - start) * (1 - Math.pow(1 - p, 3));
      from.current = v; setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className="tabular-nums" aria-label={`${currency}${value}`}>{currency}{Math.round(shown)}</span>;
}
/** Three-tier pricing with sliding billing switch, rolling prices and accent-lit featured card. */
export function PricingSection({ tiers = defaults, currency = "$", yearlyDiscount = 0.2, onSelect, className }: PricingSectionProps) {
  const [yearly, setYearly] = useState(false);
  return (
    <section className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-6", className)} aria-label="Pricing">
      <div className="mb-6 flex justify-center">
        <div className="relative flex rounded-full border border-border bg-card p-1 shadow-xs" role="group" aria-label="Billing period">
          <span aria-hidden className="absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: yearly ? "translateX(calc(100% + 4px))" : "translateX(4px)", left: 0 }} />
          {(["Monthly", "Yearly"] as const).map((label) => {
            const isYearly = label === "Yearly";
            const selected = yearly === isYearly;
            return (
              <button key={label} type="button" onClick={() => setYearly(isYearly)} aria-pressed={selected}
                className={cn("relative z-10 rounded-full px-5 py-2 text-sm font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground")}>
                {label}{isYearly ? <span className={cn("ml-1.5 text-xs", selected ? "text-primary-foreground/85" : "text-success")}>-{Math.round(yearlyDiscount * 100)}%</span> : null}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid items-stretch gap-4 md:grid-cols-3">
        {tiers.map((tier) => {
          const price = yearly ? Math.round(tier.monthly * (1 - yearlyDiscount)) : tier.monthly;
          return (
            <article key={tier.name}
              className={cn("relative flex flex-col rounded-[var(--radius-card)] border bg-card p-6 transition-[border-color,transform] duration-300 motion-reduce:transition-none",
                tier.featured ? "border-primary-border shadow-lg md:-translate-y-2" : "border-border shadow-xs hover:border-border-strong")}>
              {tier.featured ? <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground shadow-sm">Most popular</span> : null}
              <h3 className="text-base font-semibold text-card-foreground">{tier.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{tier.blurb}</p>
              <p className="mt-4 text-4xl font-semibold text-foreground">
                <RollingPrice value={price} currency={currency} />
                <span className="text-sm font-normal text-muted-foreground"> / month{yearly ? ", billed yearly" : ""}</span>
              </p>
              <ul className="mt-5 flex-1 space-y-2.5">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                    <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-success" />{f}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => onSelect?.(tier, yearly)}
                className={cn("mt-6 w-full rounded-[var(--radius-control)] px-5 py-2.5 text-sm font-medium shadow-xs outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95 motion-reduce:transition-none",
                  tier.featured ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground hover:border-border-strong")}>
                {tier.cta ?? `Choose ${tier.name}`}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
export default PricingSection;

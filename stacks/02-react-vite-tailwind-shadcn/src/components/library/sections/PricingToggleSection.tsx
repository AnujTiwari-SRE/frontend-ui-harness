import { useId, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type PricingTier = {
  name: string;
  description?: string;
  /** Display strings, supplied by the caller — never invented prices. */
  monthlyPrice: string;
  annualPrice: string;
  /** e.g. "/month" monthly, "/month, billed annually" annual. */
  monthlyNote?: string;
  annualNote?: string;
  features: string[];
  cta: { label: string; href: string };
  featured?: boolean;
  badge?: string;
};

export type PricingToggleSectionProps = {
  heading: string;
  subcopy?: string;
  tiers: PricingTier[];
  defaultPeriod?: "monthly" | "annual";
  annualSavingsLabel?: string;
  footnote?: ReactNode;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Pricing with monthly/annual toggle. The toggle is a real radio group
 * (arrow-key friendly via native inputs); the sliding pill is a motion
 * layoutId indicator and disappears under reduced motion. Prices are
 * caller-supplied strings — assumed pricing must pass `assumed`.
 */
export function PricingToggleSection({ heading, subcopy, tiers, defaultPeriod = "monthly", annualSavingsLabel, footnote, headingId, assumed = false, className }: PricingToggleSectionProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  const reduce = useReducedMotion();
  const [period, setPeriod] = useState<"monthly" | "annual">(defaultPeriod);
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "pricing-content" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <div className="mx-auto max-w-[var(--container-reading)] text-center">
          <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
          {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
          {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
          <fieldset className="mt-8 inline-flex rounded-full border border-border bg-surface p-1">
            <legend className="sr-only">Billing period</legend>
            {(["monthly", "annual"] as const).map((p) => (
              <label key={p} className="relative cursor-pointer">
                <input type="radio" name={`${id}-period`} value={p} checked={period === p} onChange={() => setPeriod(p)} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
                {period === p && !reduce ? <motion.span layoutId={`${id}-pill`} aria-hidden="true" className="absolute inset-0 rounded-full bg-card shadow-sm" transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} /> : null}
                {period === p && reduce ? <span aria-hidden="true" className="absolute inset-0 rounded-full bg-card shadow-sm" /> : null}
                <span className={cn("relative z-10 block rounded-full px-4 py-2 text-sm font-medium capitalize peer-focus-visible:ring-2 peer-focus-visible:ring-ring", period === p ? "text-foreground" : "text-muted-foreground")}>
                  {p}{p === "annual" && annualSavingsLabel ? <span className="pl-2 text-xs font-semibold text-success">{annualSavingsLabel}</span> : null}
                </span>
              </label>
            ))}
          </fieldset>
        </div>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <li key={tier.name} className={cn("flex flex-col rounded-[var(--radius-card)] border bg-card p-6", tier.featured ? "border-primary-border shadow-md" : "border-border shadow-sm")}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold">{tier.name}</h3>
                {tier.badge ? <span className="rounded-full bg-primary-subtle px-2.5 py-1 text-xs font-semibold text-primary">{tier.badge}</span> : null}
              </div>
              {tier.description ? <p className="pt-2 text-sm leading-6 text-muted-foreground">{tier.description}</p> : null}
              <p className="pt-6">
                <span className="text-4xl font-bold tracking-tight tabular-nums">{period === "monthly" ? tier.monthlyPrice : tier.annualPrice}</span>
                <span className="pl-2 text-sm text-muted-foreground">{period === "monthly" ? tier.monthlyNote : tier.annualNote}</span>
              </p>
              <ul className="flex-1 space-y-2.5 pt-6">
                {tier.features.map((f) => <li key={f} className="flex gap-2 text-sm leading-6"><Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-success" />{f}</li>)}
              </ul>
              <a href={tier.cta.href} className={cn("mt-8 inline-flex items-center justify-center rounded-[var(--radius-control)] px-5 py-3 text-sm font-semibold transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", tier.featured ? "bg-primary text-primary-foreground shadow-sm" : "border border-border bg-card hover:border-border-strong")}>{tier.cta.label}</a>
            </li>
          ))}
        </ul>
        {footnote ? <p className="pt-8 text-center text-xs leading-5 text-muted-foreground">{footnote}</p> : null}
      </div>
    </section>
  );
}
export default PricingToggleSection;

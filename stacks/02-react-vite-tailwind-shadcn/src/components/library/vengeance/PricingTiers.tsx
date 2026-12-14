// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type MonoTier = { name: string; price: string; per?: string; features: string[]; featured?: boolean; cta?: string };
export type PricingTiersProps = { tiers?: MonoTier[]; enterprise?: { title: string; body: string; cta?: string }; onSelect?: (tier: MonoTier) => void; className?: string };
const defaults: MonoTier[] = [
  { name: "01 / Basic", price: "$0", per: "forever", features: ["Core workspace", "3 projects", "Community support"] },
  { name: "02 / Pro", price: "$24", per: "per seat / month", features: ["Unlimited projects", "Advanced permissions", "Priority support"], featured: true },
  { name: "03 / Team", price: "$49", per: "per seat / month", features: ["SSO and SCIM", "Audit log", "Dedicated manager"] },
];
/** Monochrome three-tier pricing: dark featured card, mono labels, enterprise row. */
export function PricingTiers({ tiers = defaults, enterprise = { title: "Enterprise", body: "Custom limits, security review and a named support engineer.", cta: "Talk to sales" }, onSelect, className }: PricingTiersProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <section className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-sm", className)} aria-label="Pricing tiers">
      <div className="grid md:grid-cols-3">
        {tiers.map((tier, i) => (
          <article key={tier.name} onPointerEnter={() => setHovered(tier.name)} onPointerLeave={() => setHovered(null)}
            className={cn("flex flex-col p-6 transition-colors duration-300",
              tier.featured ? "bg-foreground text-background" : "bg-card text-card-foreground",
              i > 0 && "border-t border-border md:border-l md:border-t-0",
              !tier.featured && hovered === tier.name && "bg-muted/60")}>
            <p className={cn("font-mono text-xs uppercase tracking-widest", tier.featured ? "text-background/70" : "text-muted-foreground")}>{tier.name}</p>
            <p className="mt-4 font-mono text-4xl font-semibold tabular-nums">{tier.price}</p>
            <p className={cn("mt-1 font-mono text-xs", tier.featured ? "text-background/70" : "text-muted-foreground")}>{tier.per}</p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check aria-hidden className={cn("mt-0.5 h-4 w-4 shrink-0", tier.featured ? "text-background" : "text-foreground")} />{f}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onSelect?.(tier)}
              className={cn("mt-7 inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-control)] px-5 py-2.5 font-mono text-sm font-medium outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none",
                tier.featured ? "bg-background text-foreground" : "border border-border-strong bg-transparent text-foreground hover:bg-muted")}>
              {tier.cta ?? "Get started"} <ArrowRight aria-hidden className="h-4 w-4" />
            </button>
          </article>
        ))}
      </div>
      <div className="flex flex-col items-start justify-between gap-3 border-t border-border bg-muted/50 px-6 py-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">04 / {enterprise.title}</p>
          <p className="mt-1 text-sm text-foreground">{enterprise.body}</p>
        </div>
        <button type="button" onClick={() => onSelect?.({ name: enterprise.title, price: "Custom", features: [] })}
          className="inline-flex shrink-0 items-center gap-2 rounded-[var(--radius-control)] bg-foreground px-5 py-2.5 font-mono text-sm font-medium text-background outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none">
          {enterprise.cta ?? "Contact"} <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
export default PricingTiers;

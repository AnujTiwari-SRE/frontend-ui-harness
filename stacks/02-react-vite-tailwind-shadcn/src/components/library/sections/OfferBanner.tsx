// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { ArrowRight, BadgePercent } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type OfferBannerProps = { heading: string; subcopy?: string; cta: { label: string; href: string }; terms?: string; expiresLabel?: string; headingId?: string; assumed?: boolean; className?: string };

/** Promotional offer band. Terms/expiry are first-class slots — an offer without them is not shippable copy. */
export function OfferBanner({ heading, subcopy, cta, terms, expiresLabel, headingId, assumed = false, className }: OfferBannerProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "offer" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-md)]">
        <div className="rounded-[var(--radius-card)] border border-primary-border bg-primary-subtle p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-6">
            <div className="min-w-0 flex-1 basis-64">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"><BadgePercent size={16} aria-hidden="true" className="text-primary" />Offer{expiresLabel ? ` — ${expiresLabel}` : ""}</p>
              <h2 id={id} className="pt-2 font-[family-name:var(--font-display)] text-[length:var(--text-h2)] font-bold tracking-tight">{heading}</h2>
              {subcopy ? <p className="pt-2 leading-7 text-muted-foreground">{subcopy}</p> : null}
              {assumed ? <div className="pt-3">{assumedBadge}</div> : null}
            </div>
            <a href={cta.href} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">{cta.label}<ArrowRight size={16} aria-hidden="true" /></a>
          </div>
          {terms ? <p className="pt-5 text-xs leading-5 text-muted-foreground">{terms}</p> : null}
        </div>
      </div>
    </section>
  );
}
export default OfferBanner;

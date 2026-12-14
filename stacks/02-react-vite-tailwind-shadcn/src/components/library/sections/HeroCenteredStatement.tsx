import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge, type HeroCta } from "./HeroSplitProof";

export type HeroCenteredStatementProps = {
  eyebrow?: string;
  heading: ReactNode;
  subcopy?: string;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
  /** Small print under CTAs (terms, no-card note) — supplied facts only. */
  footnote?: string;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Centered statement hero: one monumental claim, one action. Works when
 * the sentence itself is the differentiator; fails when the product
 * needs showing (use HeroProductStage) or proof (HeroSplitProof).
 */
export function HeroCenteredStatement({ eyebrow, heading, subcopy, primaryCta, secondaryCta, footnote, headingId, assumed = false, className }: HeroCenteredStatementProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "hero-content" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto flex w-full max-w-[var(--container-reading)] flex-col items-center px-[var(--container-gutter)] py-[var(--space-section-xl)] text-center">
        {eyebrow ? <p className="pb-5 text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p> : null}
        <h1 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.05] tracking-tight">{heading}</h1>
        {subcopy ? <p className="max-w-xl pt-6 text-lg leading-8 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-6">{assumedBadge}</div> : null}
        {primaryCta || secondaryCta ? (
          <div className="flex flex-wrap justify-center gap-3 pt-8">
            {primaryCta ? <a href={primaryCta.href} className="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{primaryCta.label}<ArrowRight size={16} aria-hidden="true" className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a> : null}
            {secondaryCta ? <a href={secondaryCta.href} className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondaryCta.label}</a> : null}
          </div>
        ) : null}
        {footnote ? <p className="pt-4 text-xs text-muted-foreground">{footnote}</p> : null}
      </div>
    </section>
  );
}
export default HeroCenteredStatement;

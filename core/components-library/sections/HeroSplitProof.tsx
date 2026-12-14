import { useId, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type HeroCta = { label: string; href: string };

export type HeroSplitProofProps = {
  eyebrow?: string;
  heading: ReactNode;
  subcopy?: string;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
  /** Short grounded proof points (supplied facts). Never invent metrics here. */
  proofPoints?: string[];
  /** Right-hand media/product slot. */
  media?: ReactNode;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

export const assumedBadge = (
  <span data-assumed-badge className="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span>
);

/**
 * Split hero with proof beside the CTA: copy left, product/media right,
 * checkmarked proof points under the actions where hesitation happens.
 */
export function HeroSplitProof({ eyebrow, heading, subcopy, primaryCta, secondaryCta, proofPoints = [], media, headingId, assumed = false, className }: HeroSplitProofProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "hero-content" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto grid w-full max-w-[var(--container-content)] items-center gap-12 px-[var(--container-gutter)] py-[var(--space-section-lg)] lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)]">
        <div className="space-y-6">
          {eyebrow ? <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p> : null}
          <h1 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-display)] font-bold leading-[1.05] tracking-tight">{heading}</h1>
          {subcopy ? <p className="max-w-xl text-lg leading-8 text-muted-foreground">{subcopy}</p> : null}
          {assumed ? assumedBadge : null}
          {primaryCta || secondaryCta ? (
            <div className="flex flex-wrap gap-3">
              {primaryCta ? <a href={primaryCta.href} className="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{primaryCta.label}<ArrowRight size={16} aria-hidden="true" className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a> : null}
              {secondaryCta ? <a href={secondaryCta.href} className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondaryCta.label}</a> : null}
            </div>
          ) : null}
          {proofPoints.length ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {proofPoints.map((p) => <li key={p} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><Check size={15} aria-hidden="true" className="text-success" />{p}</li>)}
            </ul>
          ) : null}
        </div>
        {media ? <div className="min-w-0">{media}</div> : null}
      </div>
    </section>
  );
}
export default HeroSplitProof;

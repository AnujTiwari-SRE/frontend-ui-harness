import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge, type HeroCta } from "./HeroSplitProof";

export type HeroProductStageProps = {
  eyebrow?: string;
  heading: ReactNode;
  subcopy?: string;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
  /** Product screenshot / live demo slot, framed as a stage. */
  stage: ReactNode;
  stageCaption?: string;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Product-stage hero: short copy block, then the product itself on a
 * framed, elevated stage. The stage content is the proof — use a real
 * screenshot or interactive preview, never a decorative mock of features
 * that do not exist.
 */
export function HeroProductStage({ eyebrow, heading, subcopy, primaryCta, secondaryCta, stage, stageCaption, headingId, assumed = false, className }: HeroProductStageProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "hero-content" : undefined} className={cn("relative overflow-hidden bg-background text-foreground", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-96" style={{ background: "radial-gradient(55% 100% at 50% 0%, var(--primary-subtle), transparent 70%)" }} />
      <div className="relative mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <div className="mx-auto flex max-w-[var(--container-reading)] flex-col items-center text-center">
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
        </div>
        <figure className="mx-auto mt-14 max-w-5xl">
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-lg">{stage}</div>
          {stageCaption ? <figcaption className="pt-4 text-center text-sm text-muted-foreground">{stageCaption}</figcaption> : null}
        </figure>
      </div>
    </section>
  );
}
export default HeroProductStage;

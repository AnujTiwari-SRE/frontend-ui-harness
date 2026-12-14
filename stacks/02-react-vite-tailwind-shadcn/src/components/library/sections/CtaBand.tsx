import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge, type HeroCta } from "./HeroSplitProof";

export type CtaBandProps = {
  heading: ReactNode;
  subcopy?: string;
  primaryCta: HeroCta;
  secondaryCta?: HeroCta;
  footnote?: string;
  /** "primary" = tinted band; "surface" = quiet band; "card" = inset card. */
  variant?: "primary" | "surface" | "card";
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/** Closing call-to-action band. One primary action; footnote carries terms. */
export function CtaBand({ heading, subcopy, primaryCta, secondaryCta, footnote, variant = "primary", headingId, assumed = false, className }: CtaBandProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  const band = variant === "primary" ? "border-y border-primary-border bg-primary-subtle" : variant === "surface" ? "border-y border-border bg-surface" : "bg-background";
  const inner = variant === "card" ? "rounded-[var(--radius-card)] border border-border bg-card px-6 py-12 shadow-sm sm:px-12" : "py-[var(--space-section-md)]";
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "cta-content" : undefined} className={cn("text-foreground", band, className)}>
      <div className={cn("mx-auto flex w-full max-w-[var(--container-content)] flex-col items-center px-[var(--container-gutter)] text-center", inner)}>
        <h2 id={id} className="max-w-2xl font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold leading-tight tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-xl pt-4 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="flex flex-wrap justify-center gap-3 pt-8">
          <a href={primaryCta.href} className="group inline-flex items-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{primaryCta.label}<ArrowRight size={16} aria-hidden="true" className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" /></a>
          {secondaryCta ? <a href={secondaryCta.href} className="inline-flex items-center rounded-[var(--radius-control)] border border-border bg-card px-5 py-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{secondaryCta.label}</a> : null}
        </div>
        {footnote ? <p className="pt-4 text-xs text-muted-foreground">{footnote}</p> : null}
      </div>
    </section>
  );
}
export default CtaBand;

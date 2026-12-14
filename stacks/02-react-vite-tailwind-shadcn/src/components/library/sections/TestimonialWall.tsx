import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type Testimonial = {
  quote: string;
  author: string;
  role?: string;
  avatar?: ReactNode;
  /** Link to the source (review, case study) when one exists. */
  sourceHref?: string;
  sourceLabel?: string;
};

export type TestimonialWallProps = {
  heading: string;
  subcopy?: string;
  testimonials: Testimonial[];
  headingId?: string;
  /** Required when quotes are sample content — renders the honesty badge. */
  assumed?: boolean;
  className?: string;
};

/**
 * Testimonial wall (masonry columns). Real quotes with real attribution
 * only; invented testimonials presented as real are banned kit-wide —
 * sample content must pass `assumed` and use neutral author slots.
 */
export function TestimonialWall({ heading, subcopy, testimonials, headingId, assumed = false, className }: TestimonialWallProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "testimonials" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <div className="max-w-[var(--container-reading)]">
          <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
          {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
          {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        </div>
        <ul className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {testimonials.map((t) => (
            <li key={t.author + t.quote.slice(0, 24)} className="mb-6 break-inside-avoid">
              <figure className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-sm">
                <blockquote className="text-base leading-7"><p>{t.quote}</p></blockquote>
                <figcaption className="flex items-center gap-3 pt-5">
                  {t.avatar ? <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-semibold text-muted-foreground">{t.avatar}</span> : null}
                  <span className="min-w-0">
                    <span className="block min-w-0 truncate text-sm font-semibold">{t.author}</span>
                    {t.role ? <span className="block min-w-0 truncate text-sm text-muted-foreground">{t.role}</span> : null}
                    {t.sourceHref ? <a href={t.sourceHref} className="rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.sourceLabel ?? "Source"}</a> : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default TestimonialWall;

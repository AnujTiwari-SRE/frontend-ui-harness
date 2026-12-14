import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type LogoWallItem = { name: string; logo?: ReactNode; href?: string };

export type LogoWallSectionProps = {
  /** e.g. "Teams using X" — only with real, permitted logos. */
  heading: string;
  logos: LogoWallItem[];
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Logo wall. Honesty rule: every logo must be a real customer/partner
 * with permission; placeholder brand names are invented proof. When
 * content is assumed, the badge renders and logos should be neutral
 * slots, not real company names.
 */
export function LogoWallSection({ heading, logos, headingId, assumed = false, className }: LogoWallSectionProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "logo-wall" : undefined} className={cn("border-y border-border bg-surface text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
        <h2 id={id} className="text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">{heading}</h2>
        {assumed ? <div className="pt-4 text-center">{assumedBadge}</div> : null}
        <ul className="mt-8 grid grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((item) => {
            const content = item.logo ?? <span className="text-base font-semibold tracking-tight text-muted-foreground">{item.name}</span>;
            return (
              <li key={item.name} className="flex items-center justify-center opacity-80 transition-opacity duration-[var(--duration-fast)] hover:opacity-100 motion-reduce:transition-none">
                {item.href ? <a href={item.href} aria-label={item.name} className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{content}</a> : content}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
export default LogoWallSection;

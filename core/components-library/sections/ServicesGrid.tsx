// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type ServiceItem = { title: string; description: string; icon?: ReactNode; href?: string; meta?: string };
export type ServicesGridProps = { heading: string; subcopy?: string; services: ServiceItem[]; columns?: 2 | 3 | 4; headingId?: string; assumed?: boolean; className?: string };

/** Card grid of services. Empty state keeps the section honest when no services are supplied yet. */
export function ServicesGrid({ heading, subcopy, services, columns = 3, headingId, assumed = false, className }: ServicesGridProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  const cols = columns === 2 ? "sm:grid-cols-2" : columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "services" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {services.length === 0 ? (
          <p className="mt-8 rounded-[var(--radius-card)] border border-dashed border-border bg-surface p-6 text-muted-foreground">Services will be listed here once confirmed.</p>
        ) : (
          <ul className={cn("mt-10 grid gap-4", cols)}>
            {services.map((s) => (
              <li key={s.title} className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-[var(--elevation-1)] transition-colors duration-[var(--duration-fast)] hover:border-border-strong motion-reduce:transition-none">
                {s.icon ? <div aria-hidden="true" className="pb-4 text-primary">{s.icon}</div> : null}
                <h3 className="font-semibold">{s.title}</h3>
                <p className="pt-2 text-sm leading-6 text-muted-foreground">{s.description}</p>
                {s.meta ? <p className="pt-3 text-xs font-medium text-muted-foreground">{s.meta}</p> : null}
                {s.href ? <a href={s.href} className="mt-4 inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Learn more<ArrowRight size={16} aria-hidden="true" /></a> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
export default ServicesGrid;

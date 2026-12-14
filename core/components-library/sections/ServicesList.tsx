// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";
import type { ServiceItem } from "./ServicesGrid";

export type ServicesListProps = { heading: string; subcopy?: string; services: ServiceItem[]; numbered?: boolean; headingId?: string; assumed?: boolean; className?: string };

/** Editorial row list of services — the dense alternative to ServicesGrid. */
export function ServicesList({ heading, subcopy, services, numbered = true, headingId, assumed = false, className }: ServicesListProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "services" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {services.length === 0 ? <p className="mt-8 text-muted-foreground">Services will be listed here once confirmed.</p> : (
          <ol className="mt-10 divide-y divide-border border-y border-border">
            {services.map((s, i) => {
              const inner = (<>
                {numbered ? <span aria-hidden="true" className="text-sm font-semibold tabular-nums text-muted-foreground">{String(i + 1).padStart(2, "0")}</span> : null}
                <span className="min-w-0 flex-1"><span className="block font-semibold">{s.title}</span><span className="block pt-1 text-sm leading-6 text-muted-foreground">{s.description}</span></span>
                {s.meta ? <span className="hidden shrink-0 text-sm text-muted-foreground sm:block">{s.meta}</span> : null}
                {s.href ? <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 text-muted-foreground" /> : null}
              </>);
              const cls = "flex items-start gap-4 py-6 sm:gap-8";
              return <li key={s.title}>{s.href ? <a href={s.href} className={cn(cls, "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}>{inner}</a> : <div className={cls}>{inner}</div>}</li>;
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
export default ServicesList;

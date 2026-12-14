// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type TimelineEntry = { date: string; title: string; description?: string; current?: boolean };
export type TimelineSectionProps = { heading: string; subcopy?: string; entries: TimelineEntry[]; headingId?: string; assumed?: boolean; className?: string };

/** Vertical timeline (history, process, milestones). Dates are caller-supplied; current entry is marked in text, not colour alone. */
export function TimelineSection({ heading, subcopy, entries, headingId, assumed = false, className }: TimelineSectionProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "timeline" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {entries.length === 0 ? <p className="pt-8 text-muted-foreground">Milestones will appear here once confirmed.</p> : (
          <ol className="relative mt-10 space-y-10 border-l border-border pl-8">
            {entries.map((e) => (
              <li key={e.date + e.title} className="relative">
                <span aria-hidden="true" className={cn("absolute -left-[2.35rem] top-1 size-3 rounded-full border-2 border-background", e.current ? "bg-primary" : "bg-border-strong")} />
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{e.date}{e.current ? <span className="ml-2 rounded-full border border-primary-border bg-primary-subtle px-2 py-0.5 normal-case tracking-normal text-foreground">Current</span> : null}</p>
                <h3 className="pt-1.5 font-semibold">{e.title}</h3>
                {e.description ? <p className="max-w-xl pt-1.5 text-sm leading-6 text-muted-foreground">{e.description}</p> : null}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
export default TimelineSection;

// Clean-room pattern (21st.dev categories: FAQs, Accordions). Original implementation.
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FaqItem = { question: string; answer: ReactNode };
export type FaqAccordionSectionProps = {
  heading: ReactNode;
  description?: string;
  items: FaqItem[];
  className?: string;
};

export function FaqAccordionSection({ heading, description, items, className }: FaqAccordionSectionProps) {
  const headingId = useId();
  const baseId = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        {description ? <p className="mt-4 text-center text-base text-pretty text-muted-foreground">{description}</p> : null}
        <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-card shadow-xs">
          {items.map((item, index) => {
            const expanded = open === index;
            return (
              <div key={item.question}>
                <h3>
                  <button type="button" aria-expanded={expanded} aria-controls={`${baseId}-panel-${index}`} id={`${baseId}-button-${index}`}
                    onClick={() => setOpen(expanded ? null : index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    {item.question}
                    <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform", expanded && "rotate-180")} />
                  </button>
                </h3>
                {expanded ? (
                  <div id={`${baseId}-panel-${index}`} role="region" aria-labelledby={`${baseId}-button-${index}`} className="px-5 pb-5 text-sm text-pretty text-muted-foreground">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default FaqAccordionSection;

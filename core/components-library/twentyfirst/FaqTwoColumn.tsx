// Clean-room pattern (21st.dev category: FAQs). Original implementation.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import type { FaqItem } from "./FaqAccordionSection";

export type FaqTwoColumnProps = {
  heading: ReactNode;
  description?: string;
  items: FaqItem[];
  supportAction?: { label: string; href: string };
  className?: string;
};

export function FaqTwoColumn({ heading, description, items, supportAction, className }: FaqTwoColumnProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-3">
        <div>
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
          {description ? <p className="mt-4 text-base text-pretty text-muted-foreground">{description}</p> : null}
          {supportAction ? (
            <a href={supportAction.href} className="mt-6 inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{supportAction.label}</a>
          ) : null}
        </div>
        <dl className="grid gap-8 sm:grid-cols-2 lg:col-span-2">
          {items.map((item) => (
            <div key={item.question}>
              <dt className="text-sm font-medium text-foreground">{item.question}</dt>
              <dd className="mt-2 text-sm text-pretty text-muted-foreground">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
export default FaqTwoColumn;

// Clean-room pattern (21st.dev category: Features). Original implementation.
import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ChecklistFeatureSplitProps = {
  heading: ReactNode;
  description?: string;
  items: { title: string; description?: string }[];
  aside: ReactNode;
  asideLabel: string;
  className?: string;
};

export function ChecklistFeatureSplit({ heading, description, items, aside, asideLabel, className }: ChecklistFeatureSplitProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2">
        <div>
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {description ? <p className="mt-4 text-base text-pretty text-muted-foreground">{description}</p> : null}
          <ul className="mt-8 flex flex-col gap-4">
            {items.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="rounded-full border border-success-border bg-success-subtle p-1 text-success"><Check aria-hidden className="size-4" /></span>
                <span>
                  <span className="block text-sm font-medium text-foreground">{item.title}</span>
                  {item.description ? <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <figure aria-label={asideLabel} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">{aside}</figure>
      </div>
    </section>
  );
}
export default ChecklistFeatureSplit;

// Clean-room pattern (21st.dev category: Features). Original implementation.
import { useId, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FeatureGridCardsProps = {
  eyebrow?: string;
  heading: ReactNode;
  description?: string;
  features: { icon: LucideIcon; title: string; description: string; href?: string }[];
  className?: string;
};

export function FeatureGridCards({ eyebrow, heading, description, features, className }: FeatureGridCardsProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {description ? <p className="text-base text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const body = (
              <>
                <span className="inline-flex rounded-lg border border-primary-border bg-primary-subtle p-2 text-primary"><feature.icon aria-hidden className="size-5" /></span>
                <h3 className="mt-4 text-base font-medium text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-pretty text-muted-foreground">{feature.description}</p>
              </>
            );
            return (
              <li key={feature.title} className="rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-sm">
                {feature.href ? (
                  <a href={feature.href} className="block rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{body}</a>
                ) : body}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
export default FeatureGridCards;

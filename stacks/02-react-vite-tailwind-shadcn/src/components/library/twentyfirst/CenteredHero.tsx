// Clean-room pattern (21st.dev category: Heroes). Original implementation.
import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CenteredHeroProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  primaryAction?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  children?: ReactNode;
  className?: string;
};

export function CenteredHero({ eyebrow, title, description, primaryAction, secondaryAction, children, className }: CenteredHeroProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        {eyebrow ? <p className="rounded-full border border-primary-border bg-primary-subtle px-3 py-1 text-xs font-medium text-primary">{eyebrow}</p> : null}
        <h1 id={headingId} className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">{title}</h1>
        {description ? <p className="max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">{description}</p> : null}
        {primaryAction || secondaryAction ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {primaryAction ? (
              <a href={primaryAction.href} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                {primaryAction.label}<ArrowRight aria-hidden className="size-4" />
              </a>
            ) : null}
            {secondaryAction ? (
              <a href={secondaryAction.href} className="inline-flex items-center rounded-lg border border-border bg-card px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{secondaryAction.label}</a>
            ) : null}
          </div>
        ) : null}
        {children}
      </div>
    </section>
  );
}
export default CenteredHero;

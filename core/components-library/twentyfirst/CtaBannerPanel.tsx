// Clean-room pattern (21st.dev category: Calls to Action). Original implementation.
import { useId, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CtaBannerPanelProps = {
  heading: ReactNode;
  description?: string;
  primaryAction: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  className?: string;
};

export function CtaBannerPanel({ heading, description, primaryAction, secondaryAction, className }: CtaBannerPanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground shadow-md sm:px-12">
        <h2 id={headingId} className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{heading}</h2>
        {description ? <p className="max-w-xl text-base text-pretty opacity-90">{description}</p> : null}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a href={primaryAction.href} className="inline-flex items-center gap-2 rounded-lg bg-background px-5 py-3 text-sm font-medium text-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {primaryAction.label}<ArrowRight aria-hidden className="size-4" />
          </a>
          {secondaryAction ? (
            <a href={secondaryAction.href} className="inline-flex items-center rounded-lg border border-primary-foreground/40 px-5 py-3 text-sm font-medium transition-colors hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{secondaryAction.label}</a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
export default CtaBannerPanel;

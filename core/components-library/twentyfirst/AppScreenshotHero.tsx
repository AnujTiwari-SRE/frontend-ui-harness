// Clean-room pattern (21st.dev categories: Heroes, Images). Original implementation.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type AppScreenshotHeroProps = {
  title: ReactNode;
  description?: string;
  primaryAction?: { label: string; href: string };
  /** Screenshot or live preview node rendered inside the browser frame. */
  preview: ReactNode;
  previewLabel: string;
  addressLabel?: string;
  className?: string;
};

export function AppScreenshotHero({ title, description, primaryAction, preview, previewLabel, addressLabel = "app.example", className }: AppScreenshotHeroProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("overflow-hidden bg-background px-4 pt-16 sm:px-6 lg:px-8 lg:pt-24", className)}>
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
        <h1 id={headingId} className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">{title}</h1>
        {description ? <p className="max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">{description}</p> : null}
        {primaryAction ? (
          <a href={primaryAction.href} className="inline-flex items-center rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{primaryAction.label}</a>
        ) : null}
      </div>
      <figure aria-label={previewLabel} className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-t-xl border border-b-0 border-border bg-card shadow-lg">
        <div aria-hidden className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
          <span className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-border-strong" /><span className="size-2.5 rounded-full bg-border-strong" /><span className="size-2.5 rounded-full bg-border-strong" />
          </span>
          <span className="rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">{addressLabel}</span>
        </div>
        {preview}
      </figure>
    </section>
  );
}
export default AppScreenshotHero;

// Clean-room pattern (21st.dev category: Heroes). Original implementation.
import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SplitHeroWithMediaProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  points?: string[];
  primaryAction?: { label: string; href: string };
  media: ReactNode;
  mediaLabel: string;
  className?: string;
};

export function SplitHeroWithMedia({ eyebrow, title, description, points = [], primaryAction, media, mediaLabel, className }: SplitHeroWithMediaProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          <h1 id={headingId} className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">{title}</h1>
          {description ? <p className="text-base text-pretty text-muted-foreground sm:text-lg">{description}</p> : null}
          {points.length ? (
            <ul className="flex flex-col gap-2">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-sm text-foreground">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{point}
                </li>
              ))}
            </ul>
          ) : null}
          {primaryAction ? (
            <a href={primaryAction.href} className="inline-flex items-center rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{primaryAction.label}</a>
          ) : null}
        </div>
        <figure aria-label={mediaLabel} className="overflow-hidden rounded-xl border border-border bg-card shadow-md">{media}</figure>
      </div>
    </section>
  );
}
export default SplitHeroWithMedia;

// Clean-room pattern (21st.dev category: Features). Original implementation.
import { useId, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AlternatingFeatureRowsProps = {
  heading: ReactNode;
  rows: {
    eyebrow?: string;
    title: string;
    description: string;
    points?: string[];
    action?: { label: string; href: string };
    media: ReactNode;
    mediaLabel: string;
  }[];
  className?: string;
};

export function AlternatingFeatureRows({ heading, rows, className }: AlternatingFeatureRowsProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <div className="mt-16 flex flex-col gap-16">
          {rows.map((row, index) => (
            <article key={row.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
              <div className={cn("flex flex-col items-start gap-4", index % 2 === 1 && "lg:order-2")}>
                {row.eyebrow ? <p className="text-sm font-medium text-primary">{row.eyebrow}</p> : null}
                <h3 className="text-2xl font-semibold tracking-tight text-foreground">{row.title}</h3>
                <p className="text-base text-pretty text-muted-foreground">{row.description}</p>
                {row.points?.length ? (
                  <ul className="flex flex-col gap-2">
                    {row.points.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-sm text-foreground">
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{point}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {row.action ? (
                  <a href={row.action.href} className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    {row.action.label}<ArrowRight aria-hidden className="size-4" />
                  </a>
                ) : null}
              </div>
              <figure aria-label={row.mediaLabel} className={cn("overflow-hidden rounded-xl border border-border bg-card shadow-sm", index % 2 === 1 && "lg:order-1")}>{row.media}</figure>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default AlternatingFeatureRows;

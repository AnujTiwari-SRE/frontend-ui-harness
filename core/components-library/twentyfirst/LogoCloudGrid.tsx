// Clean-room pattern (21st.dev category: Clients). Original implementation.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type LogoCloudGridProps = {
  heading?: string;
  /** Logo nodes (images or wordmarks) supplied by the caller. */
  logos: { name: string; node: ReactNode }[];
  /** Set true while logos are placeholder content; renders the honesty badge. */
  assumed?: boolean;
  className?: string;
};

export function LogoCloudGrid({ heading, logos, assumed = false, className }: LogoCloudGridProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Customers"}
      data-assumed={assumed ? "logos" : undefined}
      className={cn("bg-background px-4 py-12 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        {heading ? <h2 id={headingId} className="text-center text-sm font-medium tracking-wide text-muted-foreground uppercase">{heading}</h2> : null}
        <ul className="mt-8 grid grid-cols-2 items-center gap-8 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((logo) => (
            <li key={logo.name} aria-label={logo.name} className="flex items-center justify-center text-muted-foreground opacity-80 transition-opacity hover:opacity-100">{logo.node}</li>
          ))}
        </ul>
        {assumed ? (
          <p data-assumed-badge className="mt-6 text-center text-xs text-muted-foreground">Sample content — replace before launch</p>
        ) : null}
      </div>
    </section>
  );
}
export default LogoCloudGrid;

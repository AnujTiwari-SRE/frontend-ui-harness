// Clean-room pattern (21st.dev categories: Features, Tabs). Original implementation.
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type FeatureTabsShowcaseProps = {
  heading: ReactNode;
  tabs: { id: string; label: string; title: string; description: string; media: ReactNode; mediaLabel: string }[];
  className?: string;
};

export function FeatureTabsShowcase({ heading, tabs, className }: FeatureTabsShowcaseProps) {
  const headingId = useId();
  const baseId = useId();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (active + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };
  const current = tabs[active];
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <div role="tablist" aria-label="Feature showcase" onKeyDown={onKeyDown} className="mt-8 flex flex-wrap justify-center gap-2">
          {tabs.map((tab, index) => (
            <button key={tab.id} ref={(el) => { tabRefs.current[index] = el; }} type="button" role="tab"
              id={`${baseId}-tab-${tab.id}`} aria-selected={index === active} aria-controls={`${baseId}-panel-${tab.id}`}
              tabIndex={index === active ? 0 : -1} onClick={() => setActive(index)}
              className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                index === active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground")}>
              {tab.label}
            </button>
          ))}
        </div>
        {current ? (
          <div role="tabpanel" id={`${baseId}-panel-${current.id}`} aria-labelledby={`${baseId}-tab-${current.id}`} className="mt-8 grid items-center gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <h3 className="text-2xl font-semibold tracking-tight text-foreground">{current.title}</h3>
              <p className="text-base text-pretty text-muted-foreground">{current.description}</p>
            </div>
            <figure aria-label={current.mediaLabel} className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">{current.media}</figure>
          </div>
        ) : null}
      </div>
    </section>
  );
}
export default FeatureTabsShowcase;

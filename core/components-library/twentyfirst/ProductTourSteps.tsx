// Clean-room pattern (21st.dev categories: Onboarding, Steppers). Original implementation.
import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ProductTourStepsProps = {
  steps: { id: string; title: string; description: string; media?: ReactNode; mediaLabel?: string }[];
  finishAction?: { label: string; href: string };
  onStepChange?: (index: number) => void;
  className?: string;
};

export function ProductTourSteps({ steps, finishAction, onStepChange, className }: ProductTourStepsProps) {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const isLast = index === steps.length - 1;
  const go = (next: number) => {
    setIndex(next);
    onStepChange?.(next);
  };
  return (
    <section aria-label="Product tour" className={cn("rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6", className)}>
      {step?.media ? (
        <figure aria-label={step.mediaLabel} className="mb-6 overflow-hidden rounded-lg border border-border">{step.media}</figure>
      ) : null}
      <div aria-live="polite">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Step {index + 1} of {steps.length}</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">{step?.title}</h2>
        <p className="mt-2 text-sm text-pretty text-muted-foreground">{step?.description}</p>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex gap-2" role="group" aria-label="Tour steps">
          {steps.map((s, i) => (
            <button key={s.id} type="button" aria-label={`Go to step ${i + 1}: ${s.title}`} aria-current={i === index} onClick={() => go(i)}
              className={cn("size-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", i === index ? "bg-primary" : "bg-border-strong")} />
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={index === 0} onClick={() => go(index - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <ArrowLeft aria-hidden className="size-4" />Back
          </button>
          {isLast && finishAction ? (
            <a href={finishAction.href} className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {finishAction.label}<ArrowRight aria-hidden className="size-4" />
            </a>
          ) : (
            <button type="button" disabled={isLast} onClick={() => go(index + 1)}
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              Next<ArrowRight aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
export default ProductTourSteps;

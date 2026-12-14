// Clean-room pattern (21st.dev categories: Steppers, Forms). Original implementation.
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CheckoutStepsPanelProps = {
  steps: { id: string; label: string }[];
  currentStepId: string;
  children: ReactNode;
  className?: string;
};

export function CheckoutStepsPanel({ steps, currentStepId, children, className }: CheckoutStepsPanelProps) {
  const currentIndex = Math.max(0, steps.findIndex((step) => step.id === currentStepId));
  return (
    <div className={cn("rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6", className)}>
      <ol aria-label="Checkout progress" className="flex flex-wrap items-center gap-2">
        {steps.map((step, index) => {
          const state = index < currentIndex ? "complete" : index === currentIndex ? "current" : "upcoming";
          return (
            <li key={step.id} aria-current={state === "current" ? "step" : undefined} className="flex items-center gap-2">
              <span aria-hidden className={cn("flex size-7 items-center justify-center rounded-full border text-xs font-medium",
                state === "complete" && "border-success-border bg-success-subtle text-success",
                state === "current" && "border-primary bg-primary text-primary-foreground",
                state === "upcoming" && "border-border bg-surface text-muted-foreground")}>
                {state === "complete" ? <Check className="size-3.5" /> : index + 1}
              </span>
              <span className={cn("text-sm", state === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground")}>{step.label}</span>
              {index < steps.length - 1 ? <span aria-hidden className="mx-1 h-px w-6 bg-border" /> : null}
            </li>
          );
        })}
      </ol>
      <div className="mt-6 border-t border-border pt-6">{children}</div>
    </div>
  );
}
export default CheckoutStepsPanel;

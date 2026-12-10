import * as React from "react"
import { Check } from "lucide-react"
import { cn } from "../../../lib/utils"

export type StepStatus = "done" | "active" | "todo"

export interface ProgressStep {
  label: string
  status?: StepStatus
  hint?: string
}

export interface StepProgressCardProps {
  title?: string
  steps: ProgressStep[]
  activeIndex?: number
  defaultActiveIndex?: number
  onStepChange?: (index: number) => void
  className?: string
}

export function StepProgressCard({
  title,
  steps,
  activeIndex,
  defaultActiveIndex = 0,
  onStepChange,
  className,
}: StepProgressCardProps) {
  const [internal, setInternal] = React.useState(defaultActiveIndex)
  const active = activeIndex ?? internal

  const statusFor = (step: ProgressStep, i: number): StepStatus =>
    step.status ?? (i < active ? "done" : i === active ? "active" : "todo")

  const progress =
    steps.length > 1 ? active / (steps.length - 1) : steps.length === 1 ? 1 : 0

  const activate = (i: number) => {
    if (activeIndex === undefined) setInternal(i)
    onStepChange?.(i)
  }

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 shadow-sm",
        className
      )}
    >
      {title ? (
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      ) : null}
      <div
        className="relative mt-5 h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={Math.max(steps.length - 1, 0)}
        aria-valuenow={active}
        aria-label={title ?? "Progress"}
      >
        <div
          className="h-full w-full origin-left rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
      <ol className="mt-4 space-y-1">
        {steps.map((step, i) => {
          const status = statusFor(step, i)
          return (
            <li key={`${step.label}-${i}`}>
              <button
                type="button"
                onClick={() => activate(i)}
                aria-current={status === "active" ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  status === "active" ? "bg-accent" : "hover:bg-accent/60"
                )}
              >
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] tabular-nums",
                    status === "done"
                      ? "border-success-border bg-success-subtle text-success"
                      : status === "active"
                        ? "border-primary-border bg-primary-subtle text-primary"
                        : "border-border bg-surface text-muted-foreground"
                  )}
                >
                  {status === "done" ? (
                    <Check className="h-3.5 w-3.5" aria-hidden />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block min-w-0 truncate text-sm",
                      status === "todo"
                        ? "text-muted-foreground"
                        : "font-medium text-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                  {step.hint ? (
                    <span className="block text-xs text-muted-foreground">
                      {step.hint}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default StepProgressCard

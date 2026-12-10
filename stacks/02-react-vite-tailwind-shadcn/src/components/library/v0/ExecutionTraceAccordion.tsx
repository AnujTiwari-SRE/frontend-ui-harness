import * as React from "react"
import {
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  Loader2,
  XCircle,
} from "lucide-react"
import { cn } from "../../../lib/utils"

export type TraceStepStatus = "running" | "done" | "error" | "queued"

export interface TraceStep {
  id: string
  label: string
  status: TraceStepStatus
  durationMs?: number
  detail?: React.ReactNode
}

export interface ExecutionTraceAccordionProps {
  steps: TraceStep[]
  defaultOpenId?: string
  className?: string
}

const statusMeta: Record<
  TraceStepStatus,
  { Icon: typeof CheckCircle2; iconClass: string; badgeClass: string; label: string }
> = {
  running: {
    Icon: Loader2,
    iconClass: "text-primary animate-spin",
    badgeClass: "border-info-border bg-info-subtle text-info",
    label: "Running",
  },
  done: {
    Icon: CheckCircle2,
    iconClass: "text-success",
    badgeClass: "border-success-border bg-success-subtle text-success",
    label: "Done",
  },
  error: {
    Icon: XCircle,
    iconClass: "text-destructive",
    badgeClass: "border-destructive-border bg-destructive-subtle text-destructive",
    label: "Failed",
  },
  queued: {
    Icon: CircleDashed,
    iconClass: "text-muted-foreground",
    badgeClass: "border-border bg-muted text-muted-foreground",
    label: "Queued",
  },
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

export function ExecutionTraceAccordion({
  steps,
  defaultOpenId,
  className,
}: ExecutionTraceAccordionProps) {
  const [openId, setOpenId] = React.useState<string | null>(
    defaultOpenId ?? steps.find((s) => s.status === "error")?.id ?? null
  )

  if (steps.length === 0) {
    return (
      <div
        className={cn(
          "rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground",
          className
        )}
      >
        No steps recorded yet. Steps appear here as the run progresses.
      </div>
    )
  }

  return (
    <div
      className={cn(
        "divide-y divide-border overflow-hidden rounded-lg border border-border bg-card shadow-sm",
        className
      )}
    >
      {steps.map((step) => {
        const meta = statusMeta[step.status]
        const open = openId === step.id
        const hasDetail = step.detail !== undefined && step.detail !== null
        return (
          <div key={step.id}>
            <button
              type="button"
              disabled={!hasDetail}
              aria-expanded={hasDetail ? open : undefined}
              onClick={() => setOpenId(open ? null : step.id)}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                hasDetail ? "hover:bg-accent" : "cursor-default"
              )}
            >
              <meta.Icon
                className={cn("h-4 w-4 shrink-0", meta.iconClass)}
                aria-hidden
              />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                {step.label}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-sm border px-1.5 py-0.5 font-mono text-[11px]",
                  meta.badgeClass
                )}
              >
                {meta.label}
              </span>
              {step.durationMs !== undefined ? (
                <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                  {formatDuration(step.durationMs)}
                </span>
              ) : null}
              {hasDetail ? (
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                    open ? "rotate-180" : ""
                  )}
                  aria-hidden
                />
              ) : null}
            </button>
            {open && hasDetail ? (
              <div className="border-t border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
                {step.detail}
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

export default ExecutionTraceAccordion

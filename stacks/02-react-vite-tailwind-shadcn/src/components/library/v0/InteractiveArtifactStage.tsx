import * as React from "react"
import { Monitor, Moon, Smartphone, Sun, Tablet } from "lucide-react"
import { cn } from "../../../lib/utils"

export type StageViewport = "desktop" | "tablet" | "mobile"
export type StagePolarity = "light" | "dark"

export interface InteractiveArtifactStageProps {
  children: React.ReactNode
  title?: string
  status?: "streaming" | "idle" | "done" | "error"
  statusLabel?: string
  defaultViewport?: StageViewport
  defaultPolarity?: StagePolarity
  className?: string
}

const viewportWidths: Record<StageViewport, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "375px",
}

const viewportButtons: {
  value: StageViewport
  label: string
  Icon: typeof Monitor
}[] = [
  { value: "desktop", label: "Desktop viewport", Icon: Monitor },
  { value: "tablet", label: "Tablet viewport", Icon: Tablet },
  { value: "mobile", label: "Mobile viewport", Icon: Smartphone },
]

const statusDot: Record<NonNullable<InteractiveArtifactStageProps["status"]>, string> = {
  streaming: "bg-primary",
  idle: "bg-muted-foreground",
  done: "bg-success",
  error: "bg-destructive",
}

export function InteractiveArtifactStage({
  children,
  title = "Preview",
  status = "idle",
  statusLabel,
  defaultViewport = "desktop",
  defaultPolarity = "light",
  className,
}: InteractiveArtifactStageProps) {
  const [viewport, setViewport] = React.useState<StageViewport>(defaultViewport)
  const [polarity, setPolarity] = React.useState<StagePolarity>(defaultPolarity)

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card shadow-sm",
        className
      )}
      aria-label={title}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-surface px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex h-2 w-2 shrink-0">
            {status === "streaming" ? (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
            ) : null}
            <span
              className={cn(
                "relative inline-flex h-2 w-2 rounded-full",
                statusDot[status]
              )}
            />
          </span>
          <span className="min-w-0 truncate text-sm font-medium text-foreground">
            {title}
          </span>
          <span aria-live="polite" className="text-xs text-muted-foreground">
            {statusLabel ??
              (status === "streaming"
                ? "Generating…"
                : status === "done"
                  ? "Ready"
                  : status === "error"
                    ? "Generation failed"
                    : "Idle")}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <div
            role="group"
            aria-label="Viewport width"
            className="flex items-center gap-1 rounded-lg bg-muted p-1"
          >
            {viewportButtons.map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                aria-label={label}
                aria-pressed={viewport === value}
                onClick={() => setViewport(value)}
                className={cn(
                  "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  viewport === value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              setPolarity((p) => (p === "light" ? "dark" : "light"))
            }
            aria-label={polarity === "light" ? "Switch canvas to dark" : "Switch canvas to light"}
            aria-pressed={polarity === "dark"}
            className="ml-1 rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {polarity === "light" ? (
              <Moon className="h-4 w-4" aria-hidden />
            ) : (
              <Sun className="h-4 w-4" aria-hidden />
            )}
          </button>
        </div>
      </div>
      <div className="overflow-auto bg-muted/40 p-4">
        <div
          className={cn(
            "mx-auto overflow-hidden rounded-lg border border-border-strong shadow-sm",
            polarity === "dark" ? "dark" : ""
          )}
          style={{ maxWidth: viewportWidths[viewport] }}
        >
          <div className="bg-background text-foreground">{children}</div>
        </div>
      </div>
    </section>
  )
}

export { InteractiveArtifactStage as InteractivePreviewStage }
export default InteractiveArtifactStage

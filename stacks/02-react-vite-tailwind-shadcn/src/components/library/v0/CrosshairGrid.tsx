import * as React from "react"
import { TrendingDown, TrendingUp } from "lucide-react"
import { cn } from "../../../lib/utils"

/* ------------------------------------------------------------------ */
/* CrosshairGrid                                                       */
/* ------------------------------------------------------------------ */

export interface CrosshairGridProps {
  columns?: number
  rows?: number
  showCrosshairs?: boolean
  className?: string
  children?: React.ReactNode
}

export function CrosshairGrid({
  columns = 4,
  rows = 2,
  showCrosshairs = true,
  className,
  children,
}: CrosshairGridProps) {
  const cells = Array.from({ length: columns * rows }, (_, i) => i)
  const hasChildren = React.Children.count(children) > 0

  return (
    <div
      className={cn("relative", className)}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {hasChildren
        ? React.Children.map(children, (child, i) => (
            <div key={i} className="relative border-b border-r border-border p-4 [&:nth-child(-n+1)]:border-t">
              {child}
              {showCrosshairs ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[7px] -top-[9px] z-10 select-none font-mono text-sm leading-none text-muted-foreground"
                >
                  +
                </span>
              ) : null}
            </div>
          ))
        : cells.map((i) => (
            <div
              key={i}
              className="relative min-h-20 border-b border-r border-border"
            >
              {showCrosshairs ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute -left-[7px] -top-[9px] z-10 select-none font-mono text-sm leading-none text-muted-foreground"
                >
                  +
                </span>
              ) : null}
            </div>
          ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* MetricSparkTile                                                     */
/* ------------------------------------------------------------------ */

export interface MetricSparkTileProps {
  label: string
  value: string
  delta?: number
  deltaLabel?: string
  points: number[]
  className?: string
}

export function MetricSparkTile({
  label,
  value,
  delta,
  deltaLabel,
  points,
  className,
}: MetricSparkTileProps) {
  const width = 96
  const height = 32
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const range = max - min || 1
  const coords = points
    .map((p, i) => {
      const x = points.length > 1 ? (i / (points.length - 1)) * width : 0
      const y = height - 3 - ((p - min) / range) * (height - 6)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")
  const positive = (delta ?? 0) >= 0

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {label}
        </p>
        {delta !== undefined ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
              positive
                ? "border-success-border bg-success-subtle text-success"
                : "border-destructive-border bg-destructive-subtle text-destructive"
            )}
          >
            {positive ? (
              <TrendingUp className="h-3 w-3" aria-hidden />
            ) : (
              <TrendingDown className="h-3 w-3" aria-hidden />
            )}
            {positive ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        ) : null}
      </div>
      <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </p>
      <div className="flex items-end justify-between gap-3">
        {deltaLabel ? (
          <p className="text-xs text-muted-foreground">{deltaLabel}</p>
        ) : (
          <span />
        )}
        <svg data-illustration
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`${label} trend`}
          className="shrink-0"
        >
          <polyline
            points={coords}
            fill="none"
            stroke="var(--chart-1)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}

export default CrosshairGrid

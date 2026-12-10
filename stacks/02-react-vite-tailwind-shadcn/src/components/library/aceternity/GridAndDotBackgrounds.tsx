import * as React from "react"
import { cn } from "../../../lib/utils"

type PatternProps = {
  children?: React.ReactNode
  className?: string
  showPattern?: boolean
  cellSize?: number
  fade?: boolean
}

function PatternLayer({ kind, cellSize, fade }: { kind: "grid" | "small-grid" | "dot"; cellSize: number; fade: boolean }) {
  const size = kind === "small-grid" ? Math.max(8, Math.floor(cellSize / 4)) : cellSize
  const backgroundImage =
    kind === "dot"
      ? "radial-gradient(circle, var(--border-strong) 1px, transparent 1px)"
      : "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)"
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-background"
      style={{
        backgroundImage,
        backgroundSize: `${size}px ${size}px`,
        maskImage: fade ? "radial-gradient(ellipse 90% 70% at 50% 40%, black 55%, transparent 100%)" : undefined,
        WebkitMaskImage: fade ? "radial-gradient(ellipse 90% 70% at 50% 40%, black 55%, transparent 100%)" : undefined,
      }}
    />
  )
}

function Base({ kind, children, className, showPattern = true, cellSize = 56, fade = true }: PatternProps & { kind: "grid" | "small-grid" | "dot" }) {
  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      {showPattern ? <PatternLayer kind={kind} cellSize={cellSize} fade={fade} /> : null}
      <div className="relative">{children}</div>
    </div>
  )
}

export function GridBackground(props: PatternProps) {
  return <Base kind="grid" {...props} />
}

export function SmallGridBackground(props: PatternProps) {
  return <Base kind="small-grid" cellSize={32} {...props} />
}

export function DotBackground(props: PatternProps) {
  return <Base kind="dot" cellSize={20} {...props} />
}

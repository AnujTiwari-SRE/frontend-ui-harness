import * as React from "react"
import { ChevronsLeftRight } from "lucide-react"
import { cn } from "../../../lib/utils"

export function CompareSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  className,
  initial = 50,
}: {
  before: React.ReactNode
  after: React.ReactNode
  beforeLabel?: string
  afterLabel?: string
  className?: string
  initial?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [value, setValue] = React.useState(initial)
  const dragging = React.useRef(false)
  const setFromClientX = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setValue(Math.min(98, Math.max(2, ((clientX - rect.left) / rect.width) * 100)))
  }
  return (
    <div
      ref={ref}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card select-none", className)}
      onPointerDown={(e) => {
        dragging.current = true
        ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        setFromClientX(e.clientX)
      }}
      onPointerMove={(e) => {
        if (dragging.current) setFromClientX(e.clientX)
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
    >
      <div className="relative">{after}</div>
      <span className="absolute top-4 right-4 rounded-full bg-background px-3 py-1 font-sans text-xs font-medium text-foreground shadow-sm">{afterLabel}</span>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>
        <div className="relative h-full">{before}</div>
        <span className="absolute top-4 left-4 rounded-full bg-background px-3 py-1 font-sans text-xs font-medium text-foreground shadow-sm">{beforeLabel}</span>
      </div>
      <div
        role="slider"
        aria-label="Comparison position"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setValue((v) => Math.max(2, v - 4))
          if (e.key === "ArrowRight") setValue((v) => Math.min(98, v + 4))
        }}
        className="absolute top-0 bottom-0 z-10 flex w-10 cursor-ew-resize items-center justify-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        style={{ left: `calc(${value}% - 1.25rem)` }}
      >
        <span className="absolute top-0 bottom-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary" />
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border-strong bg-background text-foreground shadow-md">
          <ChevronsLeftRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}

import * as React from "react"
import { cn } from "../../../lib/utils"

export function CardSpotlight({
  children,
  className,
  radius = 320,
}: {
  children?: React.ReactNode
  className?: string
  radius?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [pos, setPos] = React.useState({ x: 50, y: 50, on: false })
  const onMove = (event: React.PointerEvent) => {
    if (!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setPos({ x: event.clientX - rect.left, y: event.clientY - rect.top, on: true })
  }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setPos((p) => ({ ...p, on: false }))}
      className={cn("group relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-foreground shadow-sm", className)}
      style={{ ["--spot-x" as string]: `${pos.x}px`, ["--spot-y" as string]: `${pos.y}px` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
        style={{
          opacity: pos.on ? 1 : 0,
          background: `radial-gradient(circle ${radius}px at var(--spot-x) var(--spot-y), color-mix(in oklch, var(--primary) 14%, transparent), transparent 65%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[var(--radius-card)] border border-primary-border transition-opacity duration-300 motion-reduce:transition-none"
        style={{
          opacity: pos.on ? 0.7 : 0,
          maskImage: `radial-gradient(circle ${radius}px at var(--spot-x) var(--spot-y), black, transparent 70%)`,
          WebkitMaskImage: `radial-gradient(circle ${radius}px at var(--spot-x) var(--spot-y), black, transparent 70%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}

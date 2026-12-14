import * as React from "react"
import { cn } from "../../../lib/utils"

export function GlareCard({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [glare, setGlare] = React.useState({ x: 50, y: 50, on: false })
  const onMove = (event: React.PointerEvent) => {
    if (!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setGlare({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100, on: true })
  }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setGlare((g) => ({ ...g, on: false }))}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-foreground shadow-sm", className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
        style={{
          opacity: glare.on ? 1 : 0,
          mixBlendMode: "overlay",
          background: `radial-gradient(circle 12rem at ${glare.x}% ${glare.y}%, color-mix(in oklch, var(--foreground) 18%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}

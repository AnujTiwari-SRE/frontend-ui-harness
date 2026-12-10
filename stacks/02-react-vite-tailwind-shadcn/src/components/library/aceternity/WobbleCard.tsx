import * as React from "react"
import { cn } from "../../../lib/utils"
import { DotBackground } from "./GridAndDotBackgrounds"

export function WobbleCard({
  children,
  className,
  showPattern = false,
  intensity = 6,
}: {
  children?: React.ReactNode
  className?: string
  showPattern?: boolean
  intensity?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [transform, setTransform] = React.useState("rotate(0deg) translate(0px, 0px)")
  const onMove = (event: React.PointerEvent) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    setTransform(`rotate(${(px * intensity * 0.4).toFixed(2)}deg) translate(${(px * intensity).toFixed(1)}px, ${(py * intensity).toFixed(1)}px)`)
  }
  const inner = (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setTransform("rotate(0deg) translate(0px, 0px)")}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-foreground shadow-md transition-transform duration-300", className)}
      style={{ transform }}
    >
      <div className="relative">{children}</div>
    </div>
  )
  if (!showPattern) return inner
  return (
    <DotBackground showPattern className="rounded-[var(--radius-card)]">
      {inner}
    </DotBackground>
  )
}

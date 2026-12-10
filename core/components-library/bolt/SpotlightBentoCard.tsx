import * as React from "react"
import { cn } from "../../../lib/utils"

export type SpotlightIntensity = "none" | "subtle" | "vivid"
export type SpotlightSurface = "card" | "glass" | "elevated"

export interface SpotlightBentoCardProps {
  children: React.ReactNode
  glowIntensity?: SpotlightIntensity
  surface?: SpotlightSurface
  className?: string
  contentClassName?: string
}

const surfaceClasses: Record<SpotlightSurface, string> = {
  card: "bg-card",
  glass: "bg-card/60 backdrop-blur-[var(--surface-blur)]",
  elevated: "bg-elevated shadow-md",
}

const intensityOpacity: Record<SpotlightIntensity, number> = {
  none: 0,
  subtle: 0.35,
  vivid: 0.8,
}

export function SpotlightBentoCard({
  children,
  glowIntensity = "subtle",
  surface = "card",
  className,
  contentClassName,
}: SpotlightBentoCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null)
  const fine = React.useRef(false)

  React.useEffect(() => {
    fine.current =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
  }, [])

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!fine.current || glowIntensity === "none") return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`)
  }

  return (
    <div
      ref={cardRef}
      onMouseMove={onMouseMove}
      className={cn(
        "group relative overflow-hidden rounded-xl border border-border shadow-sm",
        surfaceClasses[surface],
        className
      )}
    >
      {/* specular top edge */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-border-strong opacity-70"
      />
      {glowIntensity !== "none" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            opacity: intensityOpacity[glowIntensity],
            background:
              "radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)",
          }}
        />
      ) : null}
      <div
        className={cn(
          "relative z-10 m-1 rounded-lg bg-surface/60 p-5",
          contentClassName
        )}
      >
        {children}
      </div>
    </div>
  )
}

export default SpotlightBentoCard

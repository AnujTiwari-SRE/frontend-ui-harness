import * as React from "react"
import { cn } from "../../../lib/utils"

export type GlassSurface = "card" | "popover" | "elevated"

export interface SpecularGlassPanelProps {
  children: React.ReactNode
  surface?: GlassSurface
  className?: string
  as?: "div" | "section" | "aside"
}

const surfaceClasses: Record<GlassSurface, string> = {
  card: "bg-card/60",
  popover: "bg-popover/70",
  elevated: "bg-elevated/70 shadow-md",
}

export function SpecularGlassPanel({
  children,
  surface = "card",
  className,
  as = "div",
}: SpecularGlassPanelProps) {
  const Tag = as as "div"
  return (
    <Tag
      className={cn(
        "relative overflow-hidden rounded-xl border border-border shadow-sm backdrop-blur-[var(--surface-blur)]",
        surfaceClasses[surface],
        className
      )}
    >
      {/* specular top rim */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-border-strong opacity-80"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-6 top-px h-6 opacity-40"
        style={{
          background:
            "radial-gradient(60% 100% at 50% 0%, var(--glow), transparent 70%)",
        }}
      />
      <div className="relative p-5">{children}</div>
    </Tag>
  )
}

export default SpecularGlassPanel

import * as React from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "../../../lib/utils"

export interface DockItem {
  id: string
  label: string
  icon: LucideIcon
  active?: boolean
  onSelect?: () => void
}

export interface FloatingDockNavProps {
  items: DockItem[]
  ariaLabel?: string
  className?: string
}

export function FloatingDockNav({
  items,
  ariaLabel = "Dock",
  className,
}: FloatingDockNavProps) {
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const scaleFor = (item: DockItem, index: number): string => {
    if (hovered === null) return "scale-100"
    const hoveredIndex = items.findIndex((i) => i.id === hovered)
    const distance = Math.abs(index - hoveredIndex)
    if (distance === 0) return "scale-125"
    if (distance === 1) return "scale-110"
    return "scale-100"
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "fixed bottom-4 left-1/2 z-50 -translate-x-1/2 transition-transform duration-300 motion-reduce:transition-none",
        mounted ? "translate-y-0" : "translate-y-6 opacity-0",
        className
      )}
    >
      <div className="relative flex items-end gap-1.5 overflow-hidden rounded-xl border border-border-strong bg-popover/80 p-2 shadow-lg backdrop-blur-[var(--surface-blur)]">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-border-strong opacity-80"
        />
        {items.map((item, index) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={item.active ? "page" : undefined}
              title={item.label}
              onClick={item.onSelect}
              onMouseEnter={() => setHovered(item.id)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(item.id)}
              onBlur={() => setHovered(null)}
              className={cn(
                "relative flex h-11 w-11 origin-bottom items-center justify-center rounded-lg transition-transform duration-150 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                scaleFor(item, index),
                item.active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {item.active ? (
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 h-1 w-1 rounded-full bg-current"
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export default FloatingDockNav

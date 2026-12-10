import * as React from "react"
import { Lock } from "lucide-react"
import { cn } from "../../../lib/utils"

const DEFAULT_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 37.7 + salt * 13.3) * 7654.321
  return x - Math.floor(x)
}

export function EvervaultMatrixCard({
  title,
  description,
  className,
  chars = DEFAULT_CHARS,
  rows = 7,
  columns = 22,
}: {
  title?: string
  description?: string
  className?: string
  chars?: string
  rows?: number
  columns?: number
}) {
  const total = rows * columns
  const [tick, setTick] = React.useState(0)
  const [hovered, setHovered] = React.useState(false)
  const timer = React.useRef<number | null>(null)
  React.useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current)
  }, [])
  const start = () => {
    setHovered(true)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    timer.current = window.setInterval(() => setTick((t) => t + 1), 90)
  }
  const stop = () => {
    setHovered(false)
    if (timer.current) window.clearInterval(timer.current)
    timer.current = null
  }
  const cells = Array.from({ length: total }, (_, i) => chars[Math.floor(seeded(i, tick + 1) * chars.length)] ?? "0")
  return (
    <div
      onPointerEnter={start}
      onPointerLeave={stop}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-sm", className)}
    >
      <div aria-hidden="true" className="grid gap-1 font-mono text-xs leading-none" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {cells.map((cell, i) => (
          <span key={i} className={cn("text-center", hovered && seeded(i, tick + 9) > 0.86 ? "text-primary" : "text-muted-foreground")}>
            {cell}
          </span>
        ))}
      </div>
      <div className="relative mt-5 flex items-start gap-4">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0">
          {title ? <h3 className="font-sans text-base font-semibold text-foreground">{title}</h3> : null}
          {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        </div>
      </div>
    </div>
  )
}

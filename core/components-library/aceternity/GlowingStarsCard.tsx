import * as React from "react"
import { Sparkle } from "lucide-react"
import { cn } from "../../../lib/utils"

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 71.9 + salt * 19.7) * 9876.543
  return x - Math.floor(x)
}

export function GlowingStarsCard({
  title,
  description,
  children,
  className,
  starCount = 48,
}: {
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
  starCount?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [spot, setSpot] = React.useState<{ x: number; y: number; on: boolean }>({ x: 50, y: 50, on: false })
  const stars = React.useMemo(
    () =>
      Array.from({ length: starCount }, (_, i) => ({
        left: seeded(i, 5) * 100,
        top: seeded(i, 6) * 62,
        bright: seeded(i, 7) > 0.82,
      })),
    [starCount],
  )
  const onMove = (event: React.PointerEvent) => {
    if (!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setSpot({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100, on: true })
  }
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, on: false }))}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-foreground shadow-sm", className)}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {stars.map((s, i) => (
          <span
            key={i}
            className={cn("absolute h-1 w-1 rounded-full", s.bright ? "bg-primary" : "bg-muted")}
            style={{ left: `${s.left}%`, top: `${s.top}%`, opacity: spot.on ? 0.95 : 0.45 }}
          />
        ))}
        <span
          className="absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
          style={{
            opacity: spot.on ? 1 : 0,
            background: `radial-gradient(circle 9rem at ${spot.x}% ${spot.y}%, color-mix(in oklch, var(--primary) 22%, transparent), transparent 70%)`,
          }}
        />
      </div>
      <div className="relative">
        <Sparkle className="mb-4 h-5 w-5 text-primary" aria-hidden="true" />
        <h3 className="font-sans text-base font-semibold">{title}</h3>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
        {children}
      </div>
    </div>
  )
}

import * as React from "react"
import { cn } from "../../../lib/utils"

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 53.3 + salt * 97.1) * 12543.123
  return x - Math.floor(x)
}

export function SparklesSurface({
  children,
  className,
  density = 36,
  seed = 11,
}: {
  children?: React.ReactNode
  className?: string
  density?: number
  seed?: number
}) {
  const count = Math.max(0, Math.min(density, 60))
  const dots = React.useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: seeded(i, seed) * 100,
        top: seeded(i, seed + 1) * 100,
        size: 1 + seeded(i, seed + 2) * 2.5,
        delay: seeded(i, seed + 3) * 4,
        duration: 2.4 + seeded(i, seed + 4) * 3,
      })),
    [count, seed],
  )
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <style>{`@keyframes sparkle-twinkle { 0%, 100% { opacity: 0.08; transform: scale(0.7); } 50% { opacity: 1; transform: scale(1.25); } } @media (prefers-reduced-motion: reduce) { .sparkle-dot { animation: none; opacity: 0.45; } }`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {dots.map((d, i) => (
          <span
            key={i}
            className="sparkle-dot absolute rounded-full bg-primary"
            style={{
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              animation: `sparkle-twinkle ${d.duration}s ease-in-out ${d.delay}s infinite`,
            }}
          />
        ))}
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

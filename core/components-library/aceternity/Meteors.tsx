import * as React from "react"
import { cn } from "../../../lib/utils"

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 91.7 + salt * 47.3) * 24634.6345
  return x - Math.floor(x)
}

export function Meteors({
  number = 18,
  className,
  children,
  seed = 3,
}: {
  number?: number
  className?: string
  children?: React.ReactNode
  seed?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [visible, setVisible] = React.useState(false)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const io = new IntersectionObserver((e) => setVisible(Boolean(e[0]?.isIntersecting)), { threshold: 0.1 })
    io.observe(node)
    return () => io.disconnect()
  }, [])
  const meteors = React.useMemo(
    () =>
      Array.from({ length: number }, (_, i) => ({
        left: seeded(i, seed) * 100,
        delay: seeded(i, seed + 1) * 6,
        duration: 4 + seeded(i, seed + 2) * 5,
      })),
    [number, seed],
  )
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <style>{`@keyframes meteor-fall { 0% { transform: translate3d(0, -10%, 0) rotate(215deg); opacity: 0; } 8% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translate3d(-38vw, 38vh, 0) rotate(215deg); opacity: 0; } } @media (prefers-reduced-motion: reduce) { .meteor-dot { animation: none; opacity: 0; } }`}</style>
      {visible ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {meteors.map((m, i) => (
            <span
              key={i}
              className="meteor-dot absolute top-0 h-0.5 w-0.5 rounded-full bg-primary shadow-md"
              style={{ left: `${m.left}%`, animation: `meteor-fall ${m.duration}s linear ${m.delay}s infinite` }}
            >
              <span
                className="absolute top-1/2 h-px w-16 -translate-y-1/2"
                style={{ background: "linear-gradient(to right, var(--foreground), transparent)" }}
              />
            </span>
          ))}
        </div>
      ) : null}
      <div className="relative">{children}</div>
    </div>
  )
}

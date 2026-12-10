import * as React from "react"
import { cn } from "../../../lib/utils"

function seeded(index: number, salt: number) {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453
  return x - Math.floor(x)
}

export function BackgroundBeamsWithCollision({
  children,
  className,
  beamCount = 10,
  seed = 7,
}: {
  children?: React.ReactNode
  className?: string
  beamCount?: number
  seed?: number
}) {
  const beams = React.useMemo(
    () =>
      Array.from({ length: beamCount }, (_, i) => ({
        left: 4 + seeded(i, seed) * 92,
        delay: seeded(i, seed + 1) * 6,
        duration: 3.5 + seeded(i, seed + 2) * 3,
        tall: 18 + seeded(i, seed + 3) * 22,
      })),
    [beamCount, seed],
  )
  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      <style>{`@keyframes beam-fall { 0% { transform: translateY(-30%); opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { transform: translateY(105%); opacity: 0; } } @keyframes beam-pulse { 0%, 100% { transform: scaleX(0.7); opacity: 0.35; } 50% { transform: scaleX(1); opacity: 0.8; } } @media (prefers-reduced-motion: reduce) { .beam-fall, .beam-pulse { animation: none; } }`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {beams.map((beam, i) => (
          <span
            key={i}
            className="beam-fall absolute top-0 w-px"
            style={{
              left: `${beam.left}%`,
              height: `${beam.tall}%`,
              background: "linear-gradient(to bottom, transparent, var(--primary))",
              animation: `beam-fall ${beam.duration}s linear ${beam.delay}s infinite`,
            }}
          />
        ))}
        <span
          className="beam-pulse absolute right-[8%] bottom-0 left-[8%] h-px bg-primary shadow-lg"
          style={{ animation: "beam-pulse 3.2s ease-in-out infinite", transformOrigin: "center" }}
        />
        <span className="absolute right-[15%] bottom-0 left-[15%] h-10 rounded-full bg-primary-subtle blur-3xl" />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

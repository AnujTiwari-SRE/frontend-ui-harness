import * as React from "react"
import { cn } from "../../../lib/utils"

const PATHS = [
  "M-40 120 C 240 40, 420 220, 720 120",
  "M-40 240 C 200 320, 480 140, 720 260",
  "M-40 60 C 260 160, 460 20, 720 180",
  "M-40 320 C 220 240, 520 340, 720 300",
  "M-40 180 C 300 260, 400 80, 720 60",
]

export function BackgroundBeams({
  children,
  className,
  interactive = false,
  beamCount = 5,
}: {
  children?: React.ReactNode
  className?: string
  interactive?: boolean
  beamCount?: number
}) {
  const paths = PATHS.slice(0, Math.max(1, Math.min(beamCount, PATHS.length)))
  return (
    <div className={cn("relative overflow-hidden bg-background", interactive && "group", className)}>
      <style>{`@keyframes beam-dash { to { stroke-dashoffset: -240; } } @media (prefers-reduced-motion: reduce) { .beam-animated { animation: none; } }`}</style>
      <svg data-illustration
        aria-hidden="true"
        viewBox="0 0 700 380"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
      >
        {paths.map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--border-strong)" strokeWidth="1" />
        ))}
        <path
          className="beam-animated"
          d={paths[0]}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.5"
          strokeDasharray="60 180"
          style={{ animation: "beam-dash 7s linear infinite" }}
        />
        <path
          className="beam-animated"
          d={paths[paths.length - 1]}
          fill="none"
          stroke="var(--chart-2)"
          strokeWidth="1.5"
          strokeDasharray="40 200"
          style={{ animation: "beam-dash 11s linear infinite" }}
        />
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}

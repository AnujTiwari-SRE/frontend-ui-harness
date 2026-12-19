import * as React from "react"
import { cn } from "../../../lib/utils"

export function Vortex({
  children,
  className,
  speed = 1,
}: {
  children?: React.ReactNode
  className?: string
  speed?: number
}) {
  const duration = Math.max(12, 36 / Math.max(speed, 0.25))
  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      <style>{`@keyframes vortex-spin { to { transform: rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .vortex-ring { animation: none; } }`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div
          className="vortex-ring h-[36rem] w-[36rem] max-w-full rounded-full blur-3xl"
          style={{
            animation: `vortex-spin ${duration}s linear infinite`,
            background:
              "conic-gradient(from 0deg, color-mix(in oklch, var(--primary) 32%, transparent), transparent 32%, color-mix(in oklch, var(--accent) 60%, transparent) 55%, transparent 78%, color-mix(in oklch, var(--chart-2) 26%, transparent))",
          }}
        />
        <div
          className="vortex-ring absolute h-80 w-80 rounded-full blur-2xl"
          style={{
            animation: `vortex-spin ${duration * 0.7}s linear infinite reverse`,
            background:
              "conic-gradient(from 120deg, color-mix(in oklch, var(--chart-1) 30%, transparent), transparent 45%, color-mix(in oklch, var(--primary) 24%, transparent) 70%, transparent)",
          }}
        />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

export function WavyBackground({
  children,
  className,
  speed = 1,
}: {
  children?: React.ReactNode
  className?: string
  speed?: number
}) {
  const duration = Math.max(6, 16 / Math.max(speed, 0.25))
  const strokes = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--primary)"]
  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      <style>{`@keyframes wave-drift { from { transform: translateX(0); } to { transform: translateX(-3%); } } @media (prefers-reduced-motion: reduce) { .wave-path { animation: none; } }`}</style>
      <svg data-illustration
        aria-hidden="true"
        viewBox="0 0 800 320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-70"
      >
        {strokes.map((stroke, i) => (
          <path
            key={stroke}
            className="wave-path"
            d={`M-40 ${190 + i * 26} C 140 ${130 + i * 18}, 300 ${250 + i * 8}, 470 ${180 + i * 20} C 620 ${125 + i * 14}, 720 ${230 + i * 10}, 840 ${180 + i * 18}`}
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
            style={{ animation: `wave-drift ${duration + i * 2}s ease-in-out infinite alternate` }}
          />
        ))}
      </svg>
      <div className="relative">{children}</div>
    </div>
  )
}

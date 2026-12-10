import * as React from "react"
import { cn } from "../../../lib/utils"

export function AuroraBackground({
  children,
  className,
  showPattern = true,
  intensity = 1,
}: {
  children?: React.ReactNode
  className?: string
  showPattern?: boolean
  intensity?: number
}) {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(mq.matches)
    const on = () => setReduced(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  const drift = reduced ? undefined : "aurora-drift 18s ease-in-out infinite alternate"
  return (
    <div className={cn("relative overflow-hidden bg-background text-foreground", className)}>
      <style>{`@keyframes aurora-drift { from { transform: translate3d(-4%, -2%, 0) scale(1); } to { transform: translate3d(4%, 3%, 0) scale(1.12); } } @media (prefers-reduced-motion: reduce) { .aurora-field { animation: none; } }`}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ opacity: intensity }}>
        <div
          className="aurora-field absolute -top-1/4 left-1/4 h-3/4 w-3/4 rounded-full blur-3xl"
          style={{ background: "color-mix(in oklch, var(--primary) 35%, transparent)", animation: drift }}
        />
        <div
          className="aurora-field absolute right-1/5 bottom-0 h-2/3 w-2/3 rounded-full blur-3xl"
          style={{ background: "color-mix(in oklch, var(--accent) 70%, transparent)", animation: drift, animationDelay: "-6s" }}
        />
        <div
          className="aurora-field absolute top-1/3 left-0 h-1/2 w-1/2 rounded-full blur-3xl"
          style={{ background: "color-mix(in oklch, var(--chart-2) 28%, transparent)", animation: drift, animationDelay: "-11s" }}
        />
        {showPattern ? (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, var(--border) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 40%, transparent 100%)",
              WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 40%, transparent 100%)",
            }}
          />
        ) : null}
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

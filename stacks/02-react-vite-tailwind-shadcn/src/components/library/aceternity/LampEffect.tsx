import * as React from "react"
import { cn } from "../../../lib/utils"

export function LampEffect({
  children,
  className,
  intensity = 1,
}: {
  children?: React.ReactNode
  className?: string
  intensity?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [on, setOn] = React.useState(false)
  React.useEffect(() => {
    const node = ref.current
    if (!node) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) setOn(true)
      },
      { threshold: 0.25 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-background text-foreground", className)}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center transition-opacity duration-700 motion-reduce:transition-none"
        style={{ opacity: on ? intensity : 0 }}
      >
        <div
          className="h-64 w-[36rem] max-w-full transition-transform duration-700 motion-reduce:transition-none"
          style={{
            transform: on ? "scaleX(1)" : "scaleX(0.55)",
            background:
              "conic-gradient(from 160deg at 50% 0%, transparent 0deg, color-mix(in oklch, var(--primary) 26%, transparent) 28deg, transparent 56deg)",
          }}
        />
        <div className="-mt-64 h-1 w-64 rounded-full bg-primary shadow-lg blur-[2px]" />
        <div className="h-16 w-96 rounded-full blur-3xl" style={{ background: "color-mix(in oklch, var(--primary) 30%, transparent)" }} />
      </div>
      <div
        className="relative pt-56 transition-transform duration-700 motion-reduce:transition-none"
        style={{ transform: on ? "translateY(0)" : "translateY(1rem)", opacity: on ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  )
}

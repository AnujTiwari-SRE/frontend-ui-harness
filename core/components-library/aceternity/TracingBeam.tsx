import * as React from "react"
import { cn } from "../../../lib/utils"

export function TracingBeam({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [progress, setProgress] = React.useState(0)
  React.useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const viewport = window.innerHeight * 0.75
      const next = Math.min(1, Math.max(0, (viewport - rect.top) / Math.max(rect.height, 1)))
      setProgress(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : next)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div ref={ref} className={cn("relative pl-10", className)}>
      <div aria-hidden="true" className="absolute top-0 bottom-0 left-3 w-px bg-border" />
      <div
        aria-hidden="true"
        className="absolute top-0 bottom-0 left-3 w-0.5 origin-top"
        style={{
          transform: `scaleY(${progress.toFixed(3)})`,
          background: "linear-gradient(to bottom, var(--primary), var(--chart-2))",
        }}
      />
      <span aria-hidden="true" className="absolute top-1 left-3 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-primary-border bg-primary shadow-md" />
      <div className="relative">{children}</div>
    </div>
  )
}

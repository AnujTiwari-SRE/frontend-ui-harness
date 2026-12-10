import * as React from "react"
import { cn } from "../../../lib/utils"

export function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = React.useState(0)
  React.useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const total = Math.max(node.offsetHeight - window.innerHeight, 1)
      const next = Math.min(1, Math.max(0, -rect.top / total))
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
  }, [ref])
  return progress
}

export function ContainerScroll({
  title,
  children,
  className,
}: {
  title?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const progress = useScrollProgress(ref)
  const rotateX = 18 * (1 - progress)
  const scale = 0.92 + progress * 0.08
  return (
    <div ref={ref} className={cn("relative", className)} style={{ height: "160vh" }}>
      <div className="sticky top-0 flex min-h-svh flex-col items-center justify-center overflow-hidden py-8" style={{ perspective: "900px" }}>
        {title ? <div className="mb-8 max-w-2xl px-4 text-center">{title}</div> : null}
        <div
          className="w-full max-w-4xl overflow-hidden rounded-[var(--radius-card)] border border-border-strong bg-card shadow-lg"
          style={{ transform: `rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`, transformOrigin: "center top" }}
        >
          <div className="flex items-center gap-2 border-b border-border bg-muted px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-chart-4" />
            <span className="h-2.5 w-2.5 rounded-full bg-chart-3" />
            <span className="h-2.5 w-2.5 rounded-full bg-chart-2" />
          </div>
          <div className="bg-background">{children}</div>
        </div>
      </div>
    </div>
  )
}

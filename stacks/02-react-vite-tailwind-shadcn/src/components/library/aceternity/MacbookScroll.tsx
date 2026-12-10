import * as React from "react"
import { cn } from "../../../lib/utils"

function useLocalScrollProgress(ref: React.RefObject<HTMLElement | null>) {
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

export function MacbookScroll({
  badge,
  title,
  children,
  className,
}: {
  badge?: React.ReactNode
  title?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const progress = useLocalScrollProgress(ref)
  const lid = 65 * (1 - progress)
  return (
    <div ref={ref} className={cn("relative", className)} style={{ height: "170vh" }}>
      <div className="sticky top-0 flex min-h-svh flex-col items-center justify-center overflow-hidden py-8" style={{ perspective: "1100px" }}>
        {badge ? <div className="mb-4">{badge}</div> : null}
        {title ? <div className="mb-8 max-w-2xl px-4 text-center">{title}</div> : null}
        <div className="w-full max-w-3xl" style={{ transformStyle: "preserve-3d" }}>
          <div
            className="overflow-hidden rounded-t-[var(--radius-card)] border border-border-strong bg-card shadow-lg"
            style={{ transform: `rotateX(${lid.toFixed(2)}deg)`, transformOrigin: "center bottom" }}
          >
            <div className="flex justify-center border-b border-border bg-muted py-2">
              <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            </div>
            <div className="aspect-[16/10] overflow-hidden bg-background">{children}</div>
          </div>
          <div className="relative h-4 rounded-b-[var(--radius-card)] border border-border-strong bg-elevated shadow-md">
            <span className="absolute top-0 left-1/2 h-1.5 w-24 -translate-x-1/2 rounded-b-full bg-muted" />
          </div>
        </div>
      </div>
    </div>
  )
}

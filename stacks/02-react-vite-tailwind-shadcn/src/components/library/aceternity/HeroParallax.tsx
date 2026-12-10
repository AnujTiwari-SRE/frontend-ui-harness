import * as React from "react"
import { cn } from "../../../lib/utils"

export type HeroParallaxProduct = { title: string; thumbnail: React.ReactNode }

export function HeroParallax({
  products,
  header,
  className,
}: {
  products: HeroParallaxProduct[]
  header?: React.ReactNode
  className?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [progress, setProgress] = React.useState(0)
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    let frame = 0
    const update = () => {
      frame = 0
      const node = ref.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const total = Math.max(node.offsetHeight - window.innerHeight, 1)
      setProgress(Math.min(1, Math.max(0, -rect.top / total)))
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])
  const rows = [products.slice(0, 5), products.slice(5, 10), products.slice(10, 15)]
  if (reduced) {
    return (
      <div className={cn("bg-background", className)}>
        {header}
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <figure key={p.title} className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
              {p.thumbnail}
              <figcaption className="p-4 font-sans text-sm font-medium text-foreground">{p.title}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    )
  }
  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-background", className)} style={{ height: "220vh" }}>
      <div className="sticky top-0 overflow-hidden py-10">
        {header}
        <div className="mt-8 space-y-6" style={{ perspective: "900px" }}>
          {rows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex gap-4 px-4"
              style={{
                transform: `translateX(${((rowIndex % 2 === 0 ? 1 : -1) * progress * 18 - (rowIndex % 2 === 0 ? 0 : 9)).toFixed(2)}%) rotateX(6deg)`,
              }}
            >
              {row.map((p) => (
                <figure key={p.title} className="w-72 shrink-0 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-sm">
                  <div className="aspect-[4/3] overflow-hidden">{p.thumbnail}</div>
                  <figcaption className="p-4 font-sans text-sm font-medium text-foreground">{p.title}</figcaption>
                </figure>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

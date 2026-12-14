import * as React from "react"
import { cn } from "../../../lib/utils"

export type StickyScrollItem = { title: string; description: string; content: React.ReactNode }

export function StickyScrollReveal({
  items,
  className,
}: {
  items: StickyScrollItem[]
  className?: string
}) {
  const [active, setActive] = React.useState(0)
  const itemRefs = React.useRef<Array<HTMLDivElement | null>>([])
  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = itemRefs.current.indexOf(entry.target as HTMLDivElement)
            if (idx >= 0) setActive(idx)
          }
        }
      },
      { rootMargin: "-40% 0px -45% 0px" },
    )
    itemRefs.current.forEach((node) => {
      if (node) io.observe(node)
    })
    return () => io.disconnect()
  }, [items.length])
  return (
    <div className={cn("grid gap-6 md:grid-cols-2", className)}>
      <div className="space-y-6">
        {items.map((item, i) => (
          <div
            key={item.title}
            ref={(node) => {
              itemRefs.current[i] = node
            }}
            className={cn("min-h-64 rounded-[var(--radius-card)] p-5 transition-opacity duration-300 motion-reduce:transition-none", active === i ? "opacity-100" : "opacity-40")}
          >
            <h3 className="font-sans text-xl font-semibold text-foreground">{item.title}</h3>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{item.description}</p>
          </div>
        ))}
      </div>
      <div className="relative hidden md:block">
        <div className="sticky top-8 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-md">
          {items[active]?.content}
        </div>
      </div>
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card md:hidden">{items[active]?.content}</div>
    </div>
  )
}

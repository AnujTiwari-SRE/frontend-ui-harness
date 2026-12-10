import * as React from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { cn } from "../../../lib/utils"

export type AppleCard = { src?: React.ReactNode; category: string; title: string; content: React.ReactNode }

export function AppleCardsCarousel({
  cards,
  className,
}: {
  cards: AppleCard[]
  className?: string
}) {
  const [open, setOpen] = React.useState<number | null>(null)
  const scroller = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open ])
  const scrollBy = (dir: number) => scroller.current?.scrollBy({ left: dir * 320, behavior: "smooth" })
  const active = open !== null ? cards[open] : null
  return (
    <div className={cn("relative", className)}>
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Scroll cards back" className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="Scroll cards forward" className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div ref={scroller} className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
        {cards.map((card, i) => (
          <button
            key={card.title}
            type="button"
            onClick={() => setOpen(i)}
            className="relative h-80 w-64 shrink-0 snap-start overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-left shadow-sm transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className="absolute inset-0">{card.src}</span>
            <span className="relative block font-mono text-xs text-muted-foreground">{card.category}</span>
            <span className="relative mt-2 block font-sans text-xl font-semibold text-foreground">{card.title}</span>
          </button>
        ))}
      </div>
      {active ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={active.title}>
          <button type="button" aria-label="Close details" onClick={() => setOpen(null)} className="absolute inset-0 bg-background opacity-80" />
          <div className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-lg sm:p-6">
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="font-mono text-xs text-muted-foreground">{active.category}</p>
            <h3 className="mt-2 pr-10 font-sans text-2xl font-semibold text-foreground">{active.title}</h3>
            <div className="mt-4 overflow-hidden rounded-[var(--radius-control)]">{active.src}</div>
            <div className="mt-4 text-sm text-muted-foreground">{active.content}</div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

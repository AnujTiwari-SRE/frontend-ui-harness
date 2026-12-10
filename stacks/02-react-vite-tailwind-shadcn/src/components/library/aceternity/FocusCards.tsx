import * as React from "react"
import { cn } from "../../../lib/utils"

export type FocusCardItem = { title: string; image?: React.ReactNode; description?: string }

export function FocusCards({
  cards,
  className,
}: {
  cards: FocusCardItem[]
  className?: string
}) {
  const [active, setActive] = React.useState<number | null>(null)
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)} onPointerLeave={() => setActive(null)}>
      {cards.map((card, i) => {
        const dimmed = active !== null && active !== i
        return (
          <article
            key={card.title}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            tabIndex={0}
            className={cn(
              "relative min-h-56 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-sm transition-transform duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              dimmed && "scale-[0.98] opacity-70 blur-[2px]",
            )}
          >
            <div className="absolute inset-0">{card.image}</div>
            <div
              className={cn(
                "absolute inset-x-0 bottom-0 bg-background/80 p-5 backdrop-blur-[var(--surface-blur)] transition-opacity duration-300",
                active === i ? "opacity-100" : "opacity-0",
              )}
            >
              <h3 className="font-sans text-base font-semibold text-foreground">{card.title}</h3>
              {card.description ? <p className="mt-1 text-sm text-muted-foreground">{card.description}</p> : null}
            </div>
            <h3 className={cn("relative font-sans text-base font-semibold text-foreground transition-opacity", active === i && "opacity-0")}>
              {card.title}
            </h3>
          </article>
        )
      })}
    </div>
  )
}

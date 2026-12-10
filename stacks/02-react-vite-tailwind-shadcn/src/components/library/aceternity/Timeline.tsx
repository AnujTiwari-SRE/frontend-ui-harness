import * as React from "react"
import { cn } from "../../../lib/utils"

export type TimelineEntry = { title: string; date?: string; content: React.ReactNode }

export function Timeline({
  entries,
  className,
}: {
  entries: TimelineEntry[]
  className?: string
}) {
  const refs = React.useRef<Array<HTMLLIElement | null>>([])
  const [seen, setSeen] = React.useState<Set<number>>(new Set())
  React.useEffect(() => {
    const io = new IntersectionObserver(
      (list) => {
        setSeen((prev) => {
          const next = new Set(prev)
          for (const entry of list) {
            if (entry.isIntersecting) {
              const idx = refs.current.indexOf(entry.target as HTMLLIElement)
              if (idx >= 0) next.add(idx)
            }
          }
          return next
        })
      },
      { threshold: 0.2 },
    )
    refs.current.forEach((node) => {
      if (node) io.observe(node)
    })
    return () => io.disconnect()
  }, [entries.length])
  return (
    <ol className={cn("relative space-y-8 border-l border-border pl-8", className)}>
      {entries.map((entry, i) => (
        <li
          key={entry.title}
          ref={(node) => {
            refs.current[i] = node
          }}
          className="relative transition-[opacity,transform] duration-500"
          style={{
            opacity: seen.has(i) ? 1 : 0,
            transform: seen.has(i) ? "translateY(0)" : "translateY(0.75rem)",
            transitionDelay: `${Math.min(i, 5) * 60}ms`,
          }}
        >
          <span aria-hidden="true" className={cn("absolute top-1.5 -left-[2.44rem] h-3 w-3 rounded-full border-2 border-background shadow-sm", seen.has(i) ? "bg-primary" : "bg-muted")} />
          {entry.date ? <p className="font-mono text-xs text-muted-foreground">{entry.date}</p> : null}
          <h3 className="mt-1 font-sans text-base font-semibold text-foreground">{entry.title}</h3>
          <div className="mt-2 text-sm text-muted-foreground">{entry.content}</div>
        </li>
      ))}
    </ol>
  )
}

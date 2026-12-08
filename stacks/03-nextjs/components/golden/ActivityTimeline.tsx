"use client"
import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export type TimelineSeverity = "routine" | "warning" | "error"
export interface TimelineEvent {
  id: string
  time: string
  category: string
  categoryVariant?: "default" | "secondary" | "destructive" | "outline"
  summary: string
  resource?: string
  details?: string
  severity?: TimelineSeverity
  actionLabel?: string
  onAction?: () => void
}
const DOT: Record<TimelineSeverity, string> = { routine: "bg-border-strong", warning: "bg-warning", error: "bg-destructive" }

function TimelineRow({ event }: { event: TimelineEvent }) {
  const [open, setOpen] = useState(false)
  const severity = event.severity || "routine"
  const urgent = severity !== "routine"
  return (
    <li className="flex gap-4">
      <span className="w-16 shrink-0 pt-4 text-right font-mono text-xs tabular-nums text-muted-foreground">{event.time}</span>
      <span className="flex flex-col items-center" aria-hidden="true">
        <span className={"mt-[1.15rem] h-2.5 w-2.5 shrink-0 rounded-full " + DOT[severity]} />
        <span className="w-px flex-1 bg-border" />
      </span>
      <div className="group min-w-0 flex-1 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Badge variant={event.categoryVariant || "secondary"}>{event.category}</Badge>
            <p className="text-sm font-medium text-foreground">{event.summary}</p>
          </div>
          {event.actionLabel ? (
            <Button size="sm" variant="outline" onClick={event.onAction} className={urgent ? "" : "opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"}>{event.actionLabel}</Button>
          ) : null}
        </div>
        {event.resource ? <p className="mt-1 min-w-0 truncate font-mono text-xs text-muted-foreground">{event.resource}</p> : null}
        {event.details ? (
          <div className="mt-2">
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground">
              <ChevronDown className={"h-3.5 w-3.5 transition-transform duration-150 " + (open ? "rotate-180" : "")} aria-hidden="true" />
              {open ? "Hide details" : "Show details"}
            </button>
            {open ? <p className="mt-2 text-sm text-muted-foreground">{event.details}</p> : null}
          </div>
        ) : null}
      </div>
    </li>
  )
}

export function ActivityTimeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="space-y-4" aria-label="Activity timeline">
      {events.map((e) => (
        <TimelineRow key={e.id} event={e} />
      ))}
    </ol>
  )
}

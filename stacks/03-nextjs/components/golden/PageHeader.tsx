"use client"
import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"

export type PageHeaderStatus = "live" | "idle" | "warning" | "error"
const DOT: Record<PageHeaderStatus, string> = { live: "bg-success", idle: "bg-muted-foreground", warning: "bg-warning", error: "bg-destructive" }

export function PageHeader({ title, status, statusLabel, context = [], children }: { title: string; status?: PageHeaderStatus; statusLabel?: string; context?: string[]; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/85 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {status ? <span className={"h-2 w-2 shrink-0 rounded-full " + DOT[status]} role="status" aria-label={statusLabel || status} /> : null}
        <h1 className="truncate text-base font-semibold text-foreground">{title}</h1>
        {context.map((c) => (
          <span key={c} className="hidden rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-muted-foreground md:inline-block">{c}</span>
        ))}
        {statusLabel ? <Badge variant="secondary" className="hidden sm:inline-flex">{statusLabel}</Badge> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </header>
  )
}

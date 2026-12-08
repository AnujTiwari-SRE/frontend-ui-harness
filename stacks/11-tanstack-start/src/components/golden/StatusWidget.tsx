"use client"
import { cn } from "../../lib/utils"

export type SystemStatus = "operational" | "degraded" | "outage" | "maintenance"
const MAP: Record<SystemStatus, { dot: string; label: string }> = {
  operational: { dot: "bg-success", label: "All systems operational" },
  degraded: { dot: "bg-warning", label: "Partial degradation" },
  outage: { dot: "bg-destructive", label: "Service outage" },
  maintenance: { dot: "bg-info", label: "Scheduled maintenance" },
}
// StatusWidget: compact operational status pill for footers and headers.
export function StatusWidget({ status = "operational", latencyMs, className }: { status?: SystemStatus; latencyMs?: number; className?: string }) {
  const s = MAP[status]
  return <span className={cn("inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground", className)} role="status">
    <span className={cn("h-2 w-2 rounded-full", s.dot)} aria-hidden="true" />
    <span className="font-medium text-foreground">{s.label}</span>
    {typeof latencyMs === "number" ? <span className="tabular-nums">{latencyMs} ms</span> : null}
  </span>
}

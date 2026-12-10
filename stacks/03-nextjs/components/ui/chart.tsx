"use client"
import * as React from "react"
import * as RechartsPrimitive from "recharts"
import { cn } from "@/lib/utils"
export type ChartConfig = Record<string, { label: string; color: string }>
export function ChartContainer({ config, className, children, "aria-label": ariaLabel = "Chart" }: { config: ChartConfig; className?: string; children: React.ReactNode; "aria-label"?: string }) {
  const style = {} as React.CSSProperties
  for (const [k, v] of Object.entries(config)) (style as Record<string, string>)["--color-" + k] = v.color
  return <div data-chart role="img" aria-label={ariaLabel} style={style} className={cn("min-h-[240px] w-full text-sm", className)}>
    <RechartsPrimitive.ResponsiveContainer width="100%" height="100%">{children as React.ReactElement}</RechartsPrimitive.ResponsiveContainer></div>
}
export const ChartTooltip = RechartsPrimitive.Tooltip
export function ChartTooltipContent({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color?: string }>; label?: string }) {
  if (!active || !payload || payload.length === 0) return null
  return <div className="rounded-md border border-border bg-popover px-3 py-2 text-popover-foreground shadow-md">
    <p className="mb-1 text-sm font-medium text-foreground">{label}</p>
    {payload.map(item => <p key={item.name} className="flex items-center justify-between gap-6 text-sm text-muted-foreground"><span>{item.name}</span><span className="font-mono tabular-nums text-foreground">{Number(item.value).toLocaleString("en-IN")}</span></p>)}
  </div>
}

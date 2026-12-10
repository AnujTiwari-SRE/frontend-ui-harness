"use client"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { VectorPathDraw } from "./MotionPrimitives"
const data = [
  { day: "Mon", growth: 18200, scale: 12400 }, { day: "Tue", growth: 21400, scale: 13900 },
  { day: "Wed", growth: 19800, scale: 15200 }, { day: "Thu", growth: 24600, scale: 16100 },
  { day: "Fri", growth: 26985, scale: 17800 }, { day: "Sat", growth: 22100, scale: 14900 }, { day: "Sun", growth: 16500, scale: 11200 },
]
const config: ChartConfig = { growth: { label: "Growth plan", color: "var(--chart-1)" }, scale: { label: "Scale plan", color: "var(--chart-2)" } }
export function ChartCard() {
  const reduced = useReducedMotion()
  return <Card className="min-w-0"><CardHeader className="flex flex-row items-start justify-between space-y-0">
    <div className="space-y-1"><CardTitle>Collections by plan</CardTitle><CardDescription>Daily collections this week. Growth collected Rs. 1,49,585 across 214 invoices, ahead of Scale at Rs. 1,01,500.</CardDescription></div>
    <VectorPathDraw className="hidden h-12 w-20 shrink-0 sm:block" /></CardHeader>
    <CardContent><div className="mb-4 flex gap-8" aria-label="Weekly totals"><p className="text-sm text-muted-foreground">Growth total <span className="ml-2 font-mono text-base tabular-nums text-foreground">Rs. 1,49,585</span></p><p className="text-sm text-muted-foreground">Scale total <span className="ml-2 font-mono text-base tabular-nums text-foreground">Rs. 1,01,500</span></p></div>
    <ChartContainer config={config} className="aspect-[16/7] min-h-[240px] min-w-0" aria-label="Area chart of daily collections for Growth and Scale plans, both trending upward this week">
      <AreaChart data={data} aria-label="Area chart of daily collections for Growth and Scale plans, both trending upward this week">
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} tickFormatter={(v: number) => (v / 1000).toFixed(0) + "k"} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="growth" name="Growth plan" stroke="var(--chart-1)" fill="var(--chart-1)" fillOpacity={0.16} strokeWidth={2} isAnimationActive={!reduced} />
        <Area type="monotone" dataKey="scale" name="Scale plan" stroke="var(--chart-2)" fill="var(--chart-2)" fillOpacity={0.16} strokeWidth={2} isAnimationActive={!reduced} />
      </AreaChart></ChartContainer></CardContent></Card>
}

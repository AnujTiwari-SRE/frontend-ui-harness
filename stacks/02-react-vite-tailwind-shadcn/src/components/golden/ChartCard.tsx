import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "../ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { VectorPathDraw } from "./MotionPrimitives"

// ChartCard (v18 neutral starter): title, description, series and data are
// props. The defaults are domain-free sample data (current vs previous
// period) so a fresh scaffold never presents another product's numbers as
// its own — pass your series, or badge sample data per the honesty gate
// (core/references/prompt-repair-and-content-packs.md section 4).
export type ChartSeries = { key: string; label: string }
export type ChartPoint = { label: string } & Record<string, string | number>
const DEFAULT_DATA: ChartPoint[] = [
  { label: "Mon", current: 182, previous: 124 }, { label: "Tue", current: 214, previous: 139 },
  { label: "Wed", current: 198, previous: 152 }, { label: "Thu", current: 246, previous: 161 },
  { label: "Fri", current: 270, previous: 178 }, { label: "Sat", current: 221, previous: 149 },
  { label: "Sun", current: 165, previous: 112 },
]
const DEFAULT_SERIES: ChartSeries[] = [
  { key: "current", label: "Current period" },
  { key: "previous", label: "Previous period" },
]
const SERIES_TOKENS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"]
export function ChartCard({ title = "Activity trend", description = "Daily activity this week, current period against the previous one. Sample data — pass your own series.", data = DEFAULT_DATA, series = DEFAULT_SERIES, formatValue = (v: number) => v.toLocaleString() }: {
  title?: string
  description?: string
  data?: ChartPoint[]
  series?: ChartSeries[]
  formatValue?: (value: number) => string
}) {
  const reduced = useReducedMotion()
  const config: ChartConfig = Object.fromEntries(series.map((s, i) => [s.key, { label: s.label, color: SERIES_TOKENS[i % SERIES_TOKENS.length] }]))
  const total = (key: string) => data.reduce((sum, point) => sum + (typeof point[key] === "number" ? (point[key] as number) : 0), 0)
  const maxValue = Math.max(...data.flatMap(point => series.map(s => (typeof point[s.key] === "number" ? (point[s.key] as number) : 0))), 0)
  const compact = maxValue >= 10000
  return <Card className="min-w-0 shadow-sm"><CardHeader className="flex flex-row items-start justify-between space-y-0">
    <div className="space-y-1"><CardTitle>{title}</CardTitle><CardDescription>{description}</CardDescription></div>
    <VectorPathDraw className="hidden h-12 w-20 shrink-0 sm:block" /></CardHeader>
    <CardContent><div className="mb-4 flex flex-wrap gap-8" aria-label="Period totals">{series.map(s =>
      <p key={s.key} className="text-sm text-muted-foreground">{s.label} total <span className="ml-2 font-mono text-base tabular-nums text-foreground">{formatValue(total(s.key))}</span></p>)}
    </div>
    <ChartContainer config={config} className="aspect-[16/7] min-h-[240px] min-w-0" aria-label={"Area chart: " + title + " (" + series.map(s => s.label).join(" vs ") + ")"}>
      <AreaChart data={data} aria-label={"Area chart: " + title + " (" + series.map(s => s.label).join(" vs ") + ")"}>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} width={56} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} tickFormatter={(v: number) => compact ? (v / 1000).toFixed(0) + "k" : String(v)} />
        <ChartTooltip content={<ChartTooltipContent />} />
        {series.map((s, i) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.label} stroke={SERIES_TOKENS[i % SERIES_TOKENS.length]} fill={SERIES_TOKENS[i % SERIES_TOKENS.length]} fillOpacity={0.16} strokeWidth={2} isAnimationActive={!reduced} />)}
      </AreaChart></ChartContainer></CardContent></Card>
}

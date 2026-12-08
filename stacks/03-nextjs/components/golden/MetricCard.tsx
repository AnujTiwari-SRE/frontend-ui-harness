"use client"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { KineticCounter } from "./MotionPrimitives"
export function MetricCard({ label, value, delta, deltaLabel, numericValue, prefix = "" }: { label: string; value: string; delta: number; deltaLabel: string; numericValue?: number; prefix?: string }) {
  const up = delta >= 0; const Icon = up ? ArrowUpRight : ArrowDownRight
  const format = (n: number) => prefix + Math.round(n).toLocaleString("en-IN")
  return <Card><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle></CardHeader>
  <CardContent><p className="text-3xl font-semibold text-foreground">{numericValue !== undefined ? <KineticCounter value={numericValue} format={format} /> : value}</p>
  <p className={up ? "mt-2 flex items-center gap-1 text-sm text-success" : "mt-2 flex items-center gap-1 text-sm text-destructive"}><Icon className="h-4 w-4" aria-hidden="true" />{up ? "+" : ""}{delta}% <span className="text-muted-foreground">{deltaLabel}</span></p></CardContent></Card>
}

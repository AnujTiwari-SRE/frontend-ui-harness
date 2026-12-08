"use client"
import * as React from "react"
import { AppShell } from "@/components/golden/AppShell"
import { MetricCard } from "@/components/golden/MetricCard"
import { ChartCard } from "@/components/golden/ChartCard"
import { DataTable } from "@/components/golden/DataTable"
import { StateViews } from "@/components/golden/StateViews"
import { MotionStagger, MotionStaggerItem } from "@/components/golden/MotionPrimitives"
import { rows } from "@/lib/data"
import { Button } from "@/components/ui/button"
type Status = "ready" | "loading" | "empty" | "error"
export function DashboardPage() {
  const [status, setStatus] = React.useState<Status>("ready")
  return <AppShell title="Revenue dashboard">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-medium text-foreground">December performance</h2><p className="text-sm text-muted-foreground">Every state of this page is reachable from the preview controls.</p></div>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Preview page state">{(["ready", "loading", "empty", "error"] as Status[]).map((s) => <Button key={s} size="sm" variant={status === s ? "default" : "outline"} onClick={() => setStatus(s)}>{s[0].toUpperCase() + s.slice(1)}</Button>)}</div></div>
    {status === "loading" ? <StateViews.Loading /> : status === "empty" ? <StateViews.Empty onAction={() => setStatus("ready")} /> : status === "error" ? <StateViews.Error onRetry={() => setStatus("ready")} /> : <>
      <MotionStagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MotionStaggerItem><MetricCard label="Collected this month" value="Rs. 1,49,685" delta={12.4} deltaLabel="vs November" numericValue={149685} prefix="Rs. " /></MotionStaggerItem>
        <MotionStaggerItem><MetricCard label="Invoices sent" value="128" delta={8.1} deltaLabel="vs November" /></MotionStaggerItem>
        <MotionStaggerItem><MetricCard label="Pending collection" value="Rs. 86,420" delta={-3.2} deltaLabel="vs November" /></MotionStaggerItem>
        <MotionStaggerItem><MetricCard label="Failed payments" value="6" delta={-25} deltaLabel="vs November" /></MotionStaggerItem>
      </MotionStagger>
      <ChartCard /><DataTable rows={rows} />
    </>}
  </AppShell>
}

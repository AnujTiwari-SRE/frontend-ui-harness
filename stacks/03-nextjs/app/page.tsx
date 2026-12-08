import { AppShell } from "@/components/golden/AppShell"
import { MetricCard } from "@/components/golden/MetricCard"
import { InvoiceSection } from "@/components/InvoiceSection"
import { rows } from "@/lib/data"
import { ChartCard } from "@/components/golden/ChartCard"
import { MotionReveal, MotionStagger, MotionStaggerItem } from "@/components/golden/MotionPrimitives"
// Server Component: data is read here and passed down. Interactivity lives in client leaves (AppShell, InvoiceSection).
export default function Page() {
  return <AppShell title="Revenue operations">
    <MotionStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><section className="contents" aria-label="Key metrics">
      <MotionStaggerItem><MetricCard label="Collected this week" value="Rs. 1,49,685" numericValue={149685} prefix="Rs. " delta={12.4} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Awaiting payment" value="Rs. 96,500" delta={-3.1} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Active customers" value="128" delta={4.8} deltaLabel="this month" /></MotionStaggerItem>
    </section></MotionStagger>
    <MotionReveal><ChartCard /></MotionReveal>
    <InvoiceSection rows={rows} />
  </AppShell>
}

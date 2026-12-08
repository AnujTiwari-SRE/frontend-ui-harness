import * as React from "react"
import { AppShell } from "./components/golden/AppShell"
import { MetricCard } from "./components/golden/MetricCard"
import { DataTable } from "./components/golden/DataTable"
import { FormDialog } from "./components/golden/FormDialog"
import { StateViews } from "./components/golden/StateViews"
import { Button } from "./components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card"
import { rows } from "./data"
import { ChartCard } from "./components/golden/ChartCard"
import { MotionReveal, MotionStagger, MotionStaggerItem } from "./components/golden/MotionPrimitives"
type Status = "ready" | "loading" | "empty" | "error"
import { DashboardPage } from "./components/golden/DashboardPage"
import { SettingsPage } from "./components/golden/SettingsPage"
import { LandingPage } from "./components/golden/LandingPage"
import { AuthFlow } from "./components/golden/AuthFlow"
import { ListDetailPage } from "./components/golden/ListDetailPage"
import { OnboardingWizard } from "./components/golden/OnboardingWizard"
import { RouteErrorBoundary } from "./components/golden/RouteErrorBoundary"
import { NotFoundState } from "./components/golden/NotFoundState"
export default function App() { return <RouteErrorBoundary><RoutedApp /></RouteErrorBoundary> }
function RoutedApp() {
  const path = window.location.pathname
  if (path.startsWith("/dashboard")) return <DashboardPage />
  if (path.startsWith("/settings")) return <SettingsPage />
  if (path.startsWith("/landing")) return <LandingPage />
  if (path.startsWith("/auth")) return <AuthFlow />
  if (path.startsWith("/customers")) return <ListDetailPage />
  if (path.startsWith("/onboarding")) return <OnboardingWizard />
  const known = ["/", "/dashboard", "/settings", "/landing", "/auth", "/customers", "/onboarding"]
  if (!known.some((k) => path === k || path.startsWith(k + "/"))) return <NotFoundState />
  const [status, setStatus] = React.useState<Status>("ready"); const [dialog, setDialog] = React.useState(false)
  return <AppShell title="Revenue operations">
    <MotionStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><section className="contents" aria-label="Key metrics">
      <MotionStaggerItem><MetricCard label="Collected this week" value="Rs. 1,49,685" numericValue={149685} prefix="Rs. " delta={12.4} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Awaiting payment" value="Rs. 96,500" delta={-3.1} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Active customers" value="128" delta={4.8} deltaLabel="this month" /></MotionStaggerItem>
    </section></MotionStagger>
    <MotionReveal><ChartCard /></MotionReveal>
    <Card><CardHeader className="flex flex-row items-start justify-between space-y-0"><div className="space-y-1"><CardTitle>Latest invoices</CardTitle><CardDescription>Paid, pending and failed invoices for the last 30 days.</CardDescription></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setStatus("loading")}>Preview loading</Button><Button variant="outline" size="sm" onClick={() => setStatus("empty")}>Preview empty</Button><Button variant="outline" size="sm" onClick={() => setStatus("error")}>Preview error</Button><Button size="sm" data-dialog-trigger onClick={() => setDialog(true)}>Add customer</Button></div></CardHeader>
      <CardContent>{status === "loading" ? <StateViews.Loading /> : status === "error" ? <StateViews.Error onRetry={() => setStatus("ready")} /> : status === "empty" ? <StateViews.Empty onAction={() => setDialog(true)} /> : <DataTable rows={rows} />}</CardContent></Card>
    <FormDialog open={dialog} onClose={() => setDialog(false)} />
  </AppShell>
}

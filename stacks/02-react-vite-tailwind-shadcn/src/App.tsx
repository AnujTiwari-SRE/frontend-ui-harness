import * as React from "react"
import { AppShell } from "./components/golden/AppShell"
import { MetricCard } from "./components/golden/MetricCard"
import { DataTable } from "./components/golden/DataTable"
import { FormDialog } from "./components/golden/FormDialog"
import { StateViews } from "./components/golden/StateViews"
import { Button } from "./components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card"
import { money, rows } from "./data"
import { ChartCard } from "./components/golden/ChartCard"
import { MotionReveal, MotionStagger, MotionStaggerItem } from "./components/golden/MotionPrimitives"
import { RouteErrorBoundary } from "./components/golden/RouteErrorBoundary"
import { NotFoundState } from "./components/golden/NotFoundState"

// v18 neutral starter: a fresh scaffold serves a neutral workspace home,
// NOT the invoicing demo. The demo pages (dashboard, settings, landing,
// auth, customers, onboarding, and the invoicing home below) are quarantined
// behind an explicit opt-in — VITE_HARNESS_DEMO=1 at build/dev time, or
// ?demo in the URL for a quick look — and lazy-loaded so they stay out of
// the default bundle. The files remain available as reference archetypes.
const DEMO_ENABLED =
  import.meta.env.VITE_HARNESS_DEMO === "1" ||
  new URLSearchParams(window.location.search).has("demo")

const DashboardPage = React.lazy(() => import("./components/golden/DashboardPage").then(m => ({ default: m.DashboardPage })))
const SettingsPage = React.lazy(() => import("./components/golden/SettingsPage").then(m => ({ default: m.SettingsPage })))
const LandingPage = React.lazy(() => import("./components/golden/LandingPage").then(m => ({ default: m.LandingPage })))
const AuthFlow = React.lazy(() => import("./components/golden/AuthFlow").then(m => ({ default: m.AuthFlow })))
const ListDetailPage = React.lazy(() => import("./components/golden/ListDetailPage").then(m => ({ default: m.ListDetailPage })))
const OnboardingWizard = React.lazy(() => import("./components/golden/OnboardingWizard").then(m => ({ default: m.OnboardingWizard })))

type Status = "ready" | "loading" | "empty" | "error"
export default function App() { return <RouteErrorBoundary><RoutedApp /></RouteErrorBoundary> }
function RoutedApp() {
  const path = window.location.pathname
  if (DEMO_ENABLED) {
    const demo = (page: React.ReactNode) => <React.Suspense fallback={<StateViews.Loading />}>{page}</React.Suspense>
    if (path.startsWith("/dashboard")) return demo(<DashboardPage />)
    if (path.startsWith("/settings")) return demo(<SettingsPage />)
    if (path.startsWith("/landing")) return demo(<LandingPage />)
    if (path.startsWith("/auth")) return demo(<AuthFlow />)
    if (path.startsWith("/customers")) return demo(<ListDetailPage />)
    if (path.startsWith("/onboarding")) return demo(<OnboardingWizard />)
    if (path === "/") return <DemoHome />
  }
  if (path !== "/") return <NotFoundState />
  return <StarterHome />
}

// The default scaffold home: neutral shell, honest placeholder content.
// Replace brand/nav via AppShell props and this panel with your surface —
// sample content you keep must be badged (data-assumed) and ledgered in
// design-brief.json per core/references/prompt-repair-and-content-packs.md.
function StarterHome() {
  return <AppShell title="Overview">
    <Card>
      <CardHeader>
        <CardTitle>Your workspace starts here</CardTitle>
        <CardDescription>This is the neutral starter surface. Name your product, set the navigation, and build the first real screen from the golden components.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="max-w-2xl text-sm text-muted-foreground">Brand, user and nav are props on <span className="font-mono text-foreground">AppShell</span>; chart and table defaults are domain-free sample data. The reference demo pages are quarantined — append <span className="font-mono text-foreground">?demo</span> to the URL (or set <span className="font-mono text-foreground">VITE_HARNESS_DEMO=1</span>) to browse them.</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href="/?demo">Browse the demo pages</a></Button>
          <Button variant="outline" asChild><a href="#items">See sample data</a></Button>
        </div>
      </CardContent>
    </Card>
    <div id="items" className="grid grid-cols-[minmax(0,1fr)] gap-4 [&>*]:min-w-0">
      <ChartCard />
      <Card>
        <CardHeader><CardTitle>Records</CardTitle><CardDescription>Sample records — pass your own rows, labels and formatter to DataTable.</CardDescription></CardHeader>
        <CardContent>
          <DataTable rows={[
            { id: "REC-1001", primary: "First sample record", group: "Group A", status: "Active", amount: 1240 },
            { id: "REC-1002", primary: "Second sample record with a longer name", group: "Group B", status: "Pending", amount: 860 },
            { id: "REC-1003", primary: "Third sample record", group: "Group A", status: "Complete", amount: 2315 },
            { id: "REC-1004", primary: "Fourth sample record", group: "Group C", status: "Failed", amount: 410 },
          ]} />
        </CardContent>
      </Card>
    </div>
  </AppShell>
}

// Quarantined demo home (invoicing sample). Only reachable with the demo
// opt-in above; its sample identity is passed explicitly via props.
function DemoHome() {
  const [status, setStatus] = React.useState<Status>("ready"); const [dialog, setDialog] = React.useState(false)
  return <AppShell title="Revenue operations" brand="Northwind Ops" brandSubtitle="Revenue operations" userName="Aria Mehta" userDetail="Bloom Studio">
    <MotionStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><section className="contents" aria-label="Key metrics">
      <MotionStaggerItem><MetricCard label="Collected this week" value="Rs. 1,49,685" numericValue={149685} prefix="Rs. " delta={12.4} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Awaiting payment" value="Rs. 96,500" delta={-3.1} deltaLabel="vs last week" /></MotionStaggerItem>
      <MotionStaggerItem><MetricCard label="Active customers" value="128" delta={4.8} deltaLabel="this month" /></MotionStaggerItem>
    </section></MotionStagger>
    <MotionReveal><ChartCard
      title="Collections by plan"
      description="Daily collections this week. Growth collected Rs. 1,49,585 across 214 invoices, ahead of Scale at Rs. 1,01,500."
      series={[{ key: "growth", label: "Growth plan" }, { key: "scale", label: "Scale plan" }]}
      formatValue={(v) => money(v)}
      data={[
        { label: "Mon", growth: 18200, scale: 12400 }, { label: "Tue", growth: 21400, scale: 13900 },
        { label: "Wed", growth: 19800, scale: 15200 }, { label: "Thu", growth: 24600, scale: 16100 },
        { label: "Fri", growth: 26985, scale: 17800 }, { label: "Sat", growth: 22100, scale: 14900 },
        { label: "Sun", growth: 16500, scale: 11200 },
      ]} /></MotionReveal>
    <Card><CardHeader className="flex flex-row items-start justify-between space-y-0"><div className="space-y-1"><CardTitle>Latest invoices</CardTitle><CardDescription>Paid, pending and failed invoices for the last 30 days.</CardDescription></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setStatus("loading")}>Preview loading</Button><Button variant="outline" size="sm" onClick={() => setStatus("empty")}>Preview empty</Button><Button variant="outline" size="sm" onClick={() => setStatus("error")}>Preview error</Button><Button size="sm" data-dialog-trigger onClick={() => setDialog(true)}>Add customer</Button></div></CardHeader>
      <CardContent>{status === "loading" ? <StateViews.Loading /> : status === "error" ? <StateViews.Error onRetry={() => setStatus("ready")} /> : status === "empty" ? <StateViews.Empty onAction={() => setDialog(true)} /> : <DataTable rows={rows} labels={{ id: "Invoice", primary: "Customer", group: "Plan", status: "Status", amount: "Amount" }} itemNoun="invoices" searchPlaceholder="Search customer or invoice" formatAmount={money} />}</CardContent></Card>
    <FormDialog open={dialog} onClose={() => setDialog(false)} />
  </AppShell>
}

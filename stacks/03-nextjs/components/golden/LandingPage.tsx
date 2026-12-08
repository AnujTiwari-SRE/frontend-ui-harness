"use client"
import { ArrowRight, BarChart3, BellRing, CheckCircle2, ShieldCheck, Timer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MotionReveal } from "@/components/golden/MotionPrimitives"
import { SiteHeader } from "@/components/golden/SiteHeader"
import { SiteFooter } from "@/components/golden/SiteFooter"
import { HeroIllustration } from "@/components/golden/HeroIllustration"
const features = [
  { icon: BarChart3, title: "Revenue you can reconcile", text: "Every invoice, plan change and payment lands in one ledger that matches your bank statement to the rupee." },
  { icon: Timer, title: "Month-end close in hours", text: "Recurring invoices, tax summaries and pending-payment follow-ups are prepared before your accountant asks." },
  { icon: BellRing, title: "Follow-ups that send themselves", text: "Polite, scheduled reminders for pending and failed payments, written in your voice and stopped the moment a payment clears." },
  { icon: ShieldCheck, title: "Audit-ready by default", text: "Each change carries who made it, when, and what it replaced, so a due-diligence request takes minutes, not a weekend." },
]
const plans = [
  { name: "Starter", price: "Rs. 12,400", note: "per year, up to 200 invoices a month", points: ["Recurring invoices and reminders", "UPI, cards and netbanking", "Email support"] },
  { name: "Growth", price: "Rs. 48,210", note: "per year, unlimited invoices", points: ["Everything in Starter", "Multi-branch ledgers", "Priority support and onboarding"] },
]
export function LandingPage() {
  return <div className="min-h-dvh bg-background text-foreground">
    <SiteHeader />
    <main>
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"><MotionReveal immediate><div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]"><div className="max-w-3xl"><Badge variant="secondary">Built for Indian services businesses</Badge><h1 className="mt-6 text-4xl font-semibold leading-tight">Billing that closes the month before the month closes you</h1><p className="mt-4 text-lg text-muted-foreground">RevenueDesk runs invoices, reminders and reconciliation for studios, clinics and agencies, so the work that used to eat the last week of every month finishes in an afternoon.</p><div className="mt-8 flex flex-wrap gap-3"><Button size="lg">Start free for 14 days<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button><Button size="lg" variant="outline">See a live demo</Button></div><dl className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3"><div><dt className="text-sm text-muted-foreground">Invoices reconciled monthly</dt><dd className="mt-1 text-3xl font-semibold">1,40,000+</dd></div><div><dt className="text-sm text-muted-foreground">Median close time</dt><dd className="mt-1 text-3xl font-semibold">3.5 hours</dd></div><div><dt className="text-sm text-muted-foreground">Payments recovered by reminders</dt><dd className="mt-1 text-3xl font-semibold">Rs. 2.1 crore</dd></div></dl></div><HeroIllustration className="hidden w-full lg:block" /></div></MotionReveal></section>
      <section id="features" className="border-t border-border"><div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"><h2 className="text-3xl font-semibold">The four jobs it takes off your plate</h2><div className="mt-10 grid grid-cols-1 gap-x-12 md:grid-cols-2">{features.map((f) => <div key={f.title} className="flex gap-4 border-t border-border py-6"><f.icon className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" /><div><h3 className="font-medium">{f.title}</h3><p className="mt-1 text-sm text-muted-foreground">{f.text}</p></div></div>)}</div></div></section>
      <section id="stories" className="border-t border-border bg-surface"><div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"><h2 className="text-3xl font-semibold">Operators who stopped dreading month-end</h2><div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2"><figure className="rounded-xl border border-border bg-card p-6 shadow"><blockquote className="text-base">We close on the 2nd now. Before RevenueDesk, invoices were still going out on the 9th and half the follow-ups lived in my WhatsApp.</blockquote><figcaption className="mt-4 text-sm text-muted-foreground">Priya Nair, Studio Head, Kochi design studio, 14 people</figcaption></figure><figure className="rounded-xl border border-border bg-card p-6 shadow"><blockquote className="text-base">The reminder sequence recovered eleven stuck payments in the first month. That alone paid for three years of the Growth plan.</blockquote><figcaption className="mt-4 text-sm text-muted-foreground">Rohan Shah, Director, Ahmedabad logistics firm, 40 people</figcaption></figure></div></div></section>
      <section id="pricing" className="border-t border-border"><div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8"><h2 className="text-3xl font-semibold">Pricing that pays for itself in recovered payments</h2><div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">{plans.map((p) => <Card key={p.name}><CardHeader><CardTitle>{p.name}</CardTitle><p className="text-3xl font-semibold">{p.price}<span className="ml-2 text-sm font-normal text-muted-foreground">{p.note}</span></p></CardHeader><CardContent><ul className="space-y-2 text-sm">{p.points.map((pt) => <li key={pt} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />{pt}</li>)}</ul><Button className="mt-6 w-full" variant={p.name === "Growth" ? "default" : "outline"}>Start with {p.name}</Button></CardContent></Card>)}</div></div></section>
      <section className="bg-primary text-primary-foreground"><div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8"><div><h2 className="text-3xl font-semibold">Close this month in an afternoon</h2><p className="mt-2 text-primary-foreground/80">Import your customers, send your first invoice in ten minutes, cancel any time.</p></div><Button size="lg" variant="secondary">Start free for 14 days</Button></div></section>
    </main>
    <SiteFooter />
  </div>
}

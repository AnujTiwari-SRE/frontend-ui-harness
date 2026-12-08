"use client"
import * as React from "react"
import { AppShell } from "@/components/golden/AppShell"
import { StateViews } from "@/components/golden/StateViews"
import { money, rows, type CustomerRow } from "@/lib/data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
const PAGE = 4
const notes: Record<string, string> = { "inv-2401": "Annual plan renewed after a pricing review call on 28 November.", "inv-2402": "Pays by UPI on the 5th of every month; reminder goes out on the 3rd.", "inv-2403": "Card on file failed twice in November; new card requested.", "inv-2404": "Quarterly billing agreed with their finance team in October.", "inv-2405": "Growth plan since August; usage is close to the Scale threshold.", "inv-2406": "Payment pending from their accounts team; expected this week.", "inv-2407": "Switched to annual billing to lock the 2025 price.", "inv-2408": "Failed payment recovered after the second reminder in November." }
export function ListDetailPage() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState("All")
  const [sort, setSort] = React.useState("amount-desc")
  const [page, setPage] = React.useState(0)
  const [selected, setSelected] = React.useState<CustomerRow>(rows[0])
  const filtered = rows.filter((r) => (status === "All" || r.status === status) && r.customer.toLowerCase().includes(query.toLowerCase()))
  const sorted = [...filtered].sort((a, b) => sort === "amount-desc" ? b.amount - a.amount : sort === "amount-asc" ? a.amount - b.amount : a.customer.localeCompare(b.customer))
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE))
  const pageRows = sorted.slice(page * PAGE, page * PAGE + PAGE)
  return <AppShell title="Customers">
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <Card><CardHeader><CardTitle>Customer invoices</CardTitle><div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3"><div className="space-y-1"><Label htmlFor="ld-search">Search</Label><Input id="ld-search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0) }} placeholder="Search by customer name" /></div><div className="space-y-1"><Label htmlFor="ld-status">Status</Label><Select value={status} onValueChange={(v) => { setStatus(v); setPage(0) }}><SelectTrigger id="ld-status" aria-label="Filter by status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All statuses</SelectItem><SelectItem value="Paid">Paid</SelectItem><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent></Select></div><div className="space-y-1"><Label htmlFor="ld-sort">Sort</Label><Select value={sort} onValueChange={setSort}><SelectTrigger id="ld-sort" aria-label="Sort invoices"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="amount-desc">Amount, high to low</SelectItem><SelectItem value="amount-asc">Amount, low to high</SelectItem><SelectItem value="name">Customer name</SelectItem></SelectContent></Select></div></div></CardHeader>
      <CardContent>{pageRows.length === 0 ? <StateViews.Empty onAction={() => { setQuery(""); setStatus("All"); setPage(0) }} /> : <ul className="divide-y divide-border">{pageRows.map((r) => <li key={r.id}><button type="button" onClick={() => setSelected(r)} aria-current={selected.id === r.id} className={selected.id === r.id ? "flex w-full items-center justify-between gap-3 rounded-md bg-accent px-3 py-3 text-left" : "flex w-full items-center justify-between gap-3 rounded-md px-3 py-3 text-left hover:bg-accent"}><span><span className="block font-medium text-foreground">{r.customer}</span><span className="block text-sm text-muted-foreground">{r.plan} plan</span></span><span className="flex items-center gap-3"><span className="text-sm tabular-nums text-foreground">{money(r.amount)}</span><Badge variant={r.status === "Paid" ? "success" : r.status === "Pending" ? "warning" : "destructive"}>{r.status}</Badge></span></button></li>)}</ul>}
      <div className="mt-4 flex items-center justify-between"><p className="text-sm text-muted-foreground">Page {page + 1} of {pages}</p><div className="flex gap-2"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</Button></div></div></CardContent></Card>
      <Card aria-live="polite"><CardHeader><CardTitle>{selected.customer}</CardTitle><p className="text-sm text-muted-foreground">Invoice {selected.id.toUpperCase()} on the {selected.plan} plan</p></CardHeader><CardContent><dl className="grid grid-cols-2 gap-4 text-sm"><div><dt className="text-muted-foreground">Amount</dt><dd className="mt-1 font-medium tabular-nums text-foreground">{money(selected.amount)}</dd></div><div><dt className="text-muted-foreground">Status</dt><dd className="mt-1"><Badge variant={selected.status === "Paid" ? "success" : selected.status === "Pending" ? "warning" : "destructive"}>{selected.status}</Badge></dd></div><div className="col-span-2"><dt className="text-muted-foreground">Account notes</dt><dd className="mt-1 text-foreground">{notes[selected.id]}</dd></div></dl><div className="mt-6 flex flex-wrap gap-2"><Button>Send reminder</Button><Button variant="outline">Download invoice</Button></div></CardContent></Card>
    </div>
  </AppShell>
}

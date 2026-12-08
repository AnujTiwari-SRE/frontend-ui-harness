"use client"
import * as React from "react"
import { DataTable } from "@/components/golden/DataTable"
import { FormDialog } from "@/components/golden/FormDialog"
import { StateViews } from "@/components/golden/StateViews"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { CustomerRow } from "@/lib/data"
type Status = "ready" | "loading" | "empty" | "error"
export function InvoiceSection({ rows }: { rows: CustomerRow[] }) {
  const [status, setStatus] = React.useState<Status>("ready"); const [dialog, setDialog] = React.useState(false)
  return <><Card><CardHeader className="flex flex-row items-start justify-between space-y-0"><div className="space-y-1"><CardTitle>Latest invoices</CardTitle><CardDescription>Paid, pending and failed invoices for the last 30 days.</CardDescription></div>
    <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setStatus("loading")}>Preview loading</Button><Button variant="outline" size="sm" onClick={() => setStatus("empty")}>Preview empty</Button><Button variant="outline" size="sm" onClick={() => setStatus("error")}>Preview error</Button><Button size="sm" data-dialog-trigger onClick={() => setDialog(true)}>Add customer</Button></div></CardHeader>
    <CardContent>{status === "loading" ? <StateViews.Loading /> : status === "error" ? <StateViews.Error onRetry={() => setStatus("ready")} /> : status === "empty" ? <StateViews.Empty onAction={() => setDialog(true)} /> : <DataTable rows={rows} />}</CardContent></Card>
  <FormDialog open={dialog} onClose={() => setDialog(false)} /></>
}

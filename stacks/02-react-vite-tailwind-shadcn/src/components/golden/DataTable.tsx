import * as React from "react"
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState, type ColumnFiltersState } from "@tanstack/react-table"
import { ArrowUpDown, Search } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../ui/select"

// DataTable (v18 neutral starter): domain-free by default. Rows are generic
// records; column labels, the item noun, search copy and amount formatting
// are props, and the status filter options are derived from the rows
// themselves. Legacy demo rows ({id, customer, plan, status, amount}) still
// work — customer/plan map onto primary/group — but pass labels + a
// formatter to present them as what they are.
export type DataTableRow = {
  id: string
  primary?: string
  customer?: string
  group?: string
  plan?: string
  status?: string
  amount?: number
}
export type DataTableLabels = { id: string; primary: string; group: string; status: string; amount: string }
const DEFAULT_LABELS: DataTableLabels = { id: "Reference", primary: "Name", group: "Group", status: "Status", amount: "Amount" }
type NormalizedRow = { id: string; primary: string; group: string; status: string; amount?: number }
const normalize = (row: DataTableRow): NormalizedRow => ({
  id: row.id,
  primary: row.primary ?? row.customer ?? "",
  group: row.group ?? row.plan ?? "",
  status: row.status ?? "",
  amount: row.amount,
})
const badgeFor = (status: string): "success" | "warning" | "destructive" | "secondary" => {
  const s = status.toLowerCase()
  if (["paid", "active", "complete", "completed", "done", "approved", "healthy"].includes(s)) return "success"
  if (["pending", "waiting", "review", "in progress", "degraded"].includes(s)) return "warning"
  if (["failed", "error", "overdue", "rejected", "down"].includes(s)) return "destructive"
  return "secondary"
}
export function DataTable({ rows, labels = DEFAULT_LABELS, itemNoun = "records", searchPlaceholder = "Search records", formatAmount = (v: number) => v.toLocaleString(), pageSize = 3 }: {
  rows: DataTableRow[]
  labels?: DataTableLabels
  itemNoun?: string
  searchPlaceholder?: string
  formatAmount?: (value: number) => string
  pageSize?: number
}) {
  const data = React.useMemo(() => rows.map(normalize), [rows])
  const statuses = React.useMemo(() => Array.from(new Set(data.map(r => r.status).filter(Boolean))), [data])
  const showAmount = data.some(r => r.amount !== undefined)
  const showGroup = data.some(r => r.group)
  const showStatus = statuses.length > 0
  const columns = React.useMemo<ColumnDef<NormalizedRow>[]>(() => [
    { accessorKey: "id", header: labels.id, cell: ({ getValue }) => <span className="font-mono text-sm">{String(getValue())}</span> },
    { accessorKey: "primary", header: labels.primary },
    ...(showGroup ? [{ accessorKey: "group", header: labels.group } as ColumnDef<NormalizedRow>] : []),
    ...(showStatus ? [{ accessorKey: "status", header: labels.status, filterFn: (row, id, value) => value === "all" || row.getValue(id) === value, cell: ({ getValue }) => <Badge variant={badgeFor(String(getValue()))}>{String(getValue())}</Badge> } as ColumnDef<NormalizedRow>] : []),
    ...(showAmount ? [{ accessorKey: "amount", header: labels.amount, cell: ({ getValue }) => <span className="font-mono tabular-nums">{formatAmount(Number(getValue()))}</span> } as ColumnDef<NormalizedRow>] : []),
  ], [labels, showGroup, showStatus, showAmount, formatAmount])
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [status, setStatus] = React.useState("all")
  const table = useReactTable({ data, columns, state: { sorting, globalFilter, columnFilters }, onSortingChange: setSorting, onGlobalFilterChange: setGlobalFilter, onColumnFiltersChange: setColumnFilters, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize } } })
  const setStatusFilter = (v: string) => { setStatus(v); table.getColumn("status")?.setFilterValue(v) }
  const reset = () => { setGlobalFilter(""); setStatusFilter("all") }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input value={globalFilter} onChange={e => setGlobalFilter(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} className="pl-9" /></div>
      {showStatus ? <Select value={status} onValueChange={setStatusFilter}><SelectTrigger className="w-44" aria-label={"Filter by " + labels.status.toLowerCase()}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{statuses.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select> : null}
    </div>
    <Table><TableHeader>{table.getHeaderGroups().map(hg => <TableRow key={hg.id}>{hg.headers.map(h => <TableHead key={h.id} className={h.column.id === "amount" ? "text-right" : ""}>{h.column.id === "amount" ? <Button variant="ghost" size="sm" onClick={() => h.column.toggleSorting(h.column.getIsSorted() === "asc")} aria-label={"Sort by " + labels.amount.toLowerCase()}>{labels.amount} <ArrowUpDown className="h-4 w-4" /></Button> : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>)}</TableRow>)}</TableHeader>
    <TableBody>{table.getRowModel().rows.length === 0 ? <TableRow><TableCell colSpan={columns.length} className="py-10 text-center"><p className="font-medium text-foreground">No {itemNoun} match these filters</p><p className="mt-1 text-sm text-muted-foreground">Try a different search, or clear the status filter.</p><Button variant="outline" size="sm" className="mt-4" onClick={reset}>Clear search and filters</Button></TableCell></TableRow>
      : table.getRowModel().rows.map(row => <TableRow key={row.id}>{row.getVisibleCells().map(cell => <TableCell key={cell.id} className={cell.column.id === "amount" ? "text-right" : ""}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>)}</TableBody></Table>
    <div className="flex items-center justify-between"><p className="text-sm tabular-nums text-muted-foreground">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)} — {table.getFilteredRowModel().rows.length} {itemNoun}</p>
    <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</Button><Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button></div></div>
  </div>
}

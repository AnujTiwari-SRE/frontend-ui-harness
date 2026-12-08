"use client"
import * as React from "react"
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState, type ColumnFiltersState } from "@tanstack/react-table"
import { ArrowUpDown, Search } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { money, type CustomerRow } from "@/lib/data"
const badgeFor = (s: CustomerRow["status"]) => s === "Paid" ? "success" : s === "Pending" ? "warning" : "destructive"
const columns: ColumnDef<CustomerRow>[] = [
  { accessorKey: "id", header: "Invoice", cell: ({ getValue }) => <span className="font-mono text-sm">{String(getValue())}</span> },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "plan", header: "Plan" },
  { accessorKey: "status", header: "Status", filterFn: (row, id, value) => value === "all" || row.getValue(id) === value, cell: ({ getValue }) => <Badge variant={badgeFor(getValue() as CustomerRow["status"]) as "success"}>{String(getValue())}</Badge> },
  { accessorKey: "amount", header: "Amount", cell: ({ getValue }) => <span className="font-mono tabular-nums">{money(Number(getValue()))}</span> },
]
export function DataTable({ rows }: { rows: CustomerRow[] }) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState("")
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [status, setStatus] = React.useState("all")
  const table = useReactTable({ data: rows, columns, state: { sorting, globalFilter, columnFilters }, onSortingChange: setSorting, onGlobalFilterChange: setGlobalFilter, onColumnFiltersChange: setColumnFilters, getCoreRowModel: getCoreRowModel(), getSortedRowModel: getSortedRowModel(), getFilteredRowModel: getFilteredRowModel(), getPaginationRowModel: getPaginationRowModel(), initialState: { pagination: { pageSize: 3 } } })
  const setStatusFilter = (v: string) => { setStatus(v); table.getColumn("status")?.setFilterValue(v) }
  const reset = () => { setGlobalFilter(""); setStatusFilter("all") }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input value={globalFilter} onChange={e => setGlobalFilter(e.target.value)} placeholder="Search customer or invoice" aria-label="Search invoices" className="pl-9" /></div>
      <Select value={status} onValueChange={setStatusFilter}><SelectTrigger className="w-44" aria-label="Filter by status"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem><SelectItem value="Paid">Paid</SelectItem><SelectItem value="Pending">Pending</SelectItem><SelectItem value="Failed">Failed</SelectItem></SelectContent></Select>
    </div>
    <Table><TableHeader>{table.getHeaderGroups().map(hg => <TableRow key={hg.id}>{hg.headers.map(h => <TableHead key={h.id} className={h.column.id === "amount" ? "text-right" : ""}>{h.column.id === "amount" ? <Button variant="ghost" size="sm" onClick={() => h.column.toggleSorting(h.column.getIsSorted() === "asc")} aria-label="Sort by amount">Amount <ArrowUpDown className="h-4 w-4" /></Button> : flexRender(h.column.columnDef.header, h.getContext())}</TableHead>)}</TableRow>)}</TableHeader>
    <TableBody>{table.getRowModel().rows.length === 0 ? <TableRow><TableCell colSpan={columns.length} className="py-10 text-center"><p className="font-medium text-foreground">No invoices match these filters</p><p className="mt-1 text-sm text-muted-foreground">Try a different search, or clear the status filter.</p><Button variant="outline" size="sm" className="mt-4" onClick={reset}>Clear search and filters</Button></TableCell></TableRow>
      : table.getRowModel().rows.map(row => <TableRow key={row.id}>{row.getVisibleCells().map(cell => <TableCell key={cell.id} className={cell.column.id === "amount" ? "text-right" : ""}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>)}</TableBody></Table>
    <div className="flex items-center justify-between"><p className="text-sm tabular-nums text-muted-foreground">Page {table.getState().pagination.pageIndex + 1} of {Math.max(table.getPageCount(), 1)} — {table.getFilteredRowModel().rows.length} invoices</p>
    <div className="flex gap-2"><Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</Button><Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</Button></div></div>
  </div>
}

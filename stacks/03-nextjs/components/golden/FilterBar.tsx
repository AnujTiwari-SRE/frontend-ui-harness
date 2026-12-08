"use client"
import * as React from "react"
import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export type FilterFacet = { id: string; label: string; options: string[] }
// FilterBar: data-dense toolbar for DataTable / ListDetailPage — debounced
// search, Popover facet filters with count badges, removable active pills,
// and a Reset action. Controlled: the page owns query + selected state.
export function FilterBar({ query, onQuery, facets, selected, onToggle, onReset }: { query: string; onQuery: (q: string) => void; facets: FilterFacet[]; selected: Record<string, string[]>; onToggle: (facet: string, option: string) => void; onReset: () => void }) {
  const [draft, setDraft] = React.useState(query)
  React.useEffect(() => { const id = window.setTimeout(() => onQuery(draft), 200); return () => window.clearTimeout(id) }, [draft, onQuery])
  const active = Object.entries(selected).flatMap(([facet, opts]) => opts.map((o) => ({ facet, option: o })))
  return <div className="flex flex-wrap items-center gap-2">
    <div className="relative min-w-0 flex-1 sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search invoices, customers..." aria-label="Search" className="pl-9" />
    </div>
    {facets.map((f) => <Popover key={f.id}>
      <PopoverTrigger asChild><Button variant="outline" className="gap-2"><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />{f.label}{(selected[f.id] || []).length > 0 ? <Badge variant="secondary" className="tabular-nums">{(selected[f.id] || []).length}</Badge> : null}</Button></PopoverTrigger>
      <PopoverContent align="start" className="w-56 space-y-1">
        {f.options.map((o) => { const id = f.id + "-" + o; const checked = (selected[f.id] || []).includes(o); return <div key={o} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"><Checkbox id={id} checked={checked} onCheckedChange={() => onToggle(f.id, o)} /><Label htmlFor={id} className="flex-1 cursor-pointer">{o}</Label></div> })}
      </PopoverContent>
    </Popover>)}
    {active.map((a) => <Badge key={a.facet + a.option} variant="secondary" className="gap-1">{a.option}<button type="button" aria-label={"Remove filter " + a.option} onClick={() => onToggle(a.facet, a.option)} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-3 w-3" aria-hidden="true" /></button></Badge>)}
    {(active.length > 0 || query) ? <Button variant="ghost" onClick={() => { setDraft(""); onReset() }} className="gap-1.5"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Reset</Button> : null}
  </div>
}

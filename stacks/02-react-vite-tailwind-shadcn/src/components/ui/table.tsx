import * as React from "react"
import { cn } from "../../lib/utils"
/* v17: Table gains variant / density / radius props (token-driven); defaults unchanged.
   Density + variant are applied as descendant selectors so every cell follows. */
export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> { variant?: "default" | "hairline" | "editorial"; density?: "compact" | "comfortable"; radius?: "sharp" | "rounded" }
const tableVariantClasses = { default: "", hairline: "[&_td]:border-b [&_td]:border-border [&_th]:border-b [&_th]:border-border", editorial: "[&_th]:font-mono [&_th]:text-[11px] [&_th]:uppercase [&_th]:tracking-wider" } as const
const tableDensityClasses = { compact: "[&_td]:px-3 [&_td]:py-1.5 [&_th]:h-9 [&_th]:px-3", comfortable: "[&_td]:px-5 [&_td]:py-4 [&_th]:h-14 [&_th]:px-5" } as const
export function Table({ className, variant = "default", density, radius, ...p }: TableProps) { return <div className={cn("w-full overflow-x-auto", radius === "rounded" && "rounded-[var(--radius-card)]") }><table className={cn("w-full caption-bottom text-sm", tableVariantClasses[variant], density && tableDensityClasses[density], className)} {...p} /></div> }
export function TableHeader(p: React.HTMLAttributes<HTMLTableSectionElement>) { return <thead className="border-b border-border" {...p} /> }
export function TableBody(p: React.HTMLAttributes<HTMLTableSectionElement>) { return <tbody {...p} /> }
export function TableRow({ className, ...p }: React.HTMLAttributes<HTMLTableRowElement>) { return <tr className={cn("border-b border-border transition-colors hover:bg-muted/50", className)} {...p} /> }
export function TableHead({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) { return <th className={cn("h-12 px-4 text-left align-middle font-medium text-muted-foreground", className)} {...p} /> }
export function TableCell({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) { return <td className={cn("px-4 py-3 align-middle text-foreground", className)} {...p} /> }

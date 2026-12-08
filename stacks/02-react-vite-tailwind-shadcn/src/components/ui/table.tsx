import * as React from "react"
import { cn } from "../../lib/utils"
export function Table({ className, ...p }: React.TableHTMLAttributes<HTMLTableElement>) { return <div className="w-full overflow-x-auto"><table className={cn("w-full caption-bottom text-sm", className)} {...p} /></div> }
export function TableHeader(p: React.HTMLAttributes<HTMLTableSectionElement>) { return <thead className="border-b border-border" {...p} /> }
export function TableBody(p: React.HTMLAttributes<HTMLTableSectionElement>) { return <tbody {...p} /> }
export function TableRow({ className, ...p }: React.HTMLAttributes<HTMLTableRowElement>) { return <tr className={cn("border-b border-border transition-colors hover:bg-muted/50", className)} {...p} /> }
export function TableHead({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) { return <th className={cn("h-12 px-4 text-left align-middle font-medium text-muted-foreground", className)} {...p} /> }
export function TableCell({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) { return <td className={cn("px-4 py-3 align-middle text-foreground", className)} {...p} /> }

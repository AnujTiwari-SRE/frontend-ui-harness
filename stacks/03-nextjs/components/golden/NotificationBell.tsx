"use client"
import * as React from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ScrollArea } from "@/components/ui/scroll-area"
import { notifications as seed, type NotificationItem } from "@/lib/data"

const DOT: Record<NotificationItem["tone"], string> = { info: "bg-info", success: "bg-success", warning: "bg-warning", destructive: "bg-destructive" }
// NotificationBell: accessible Popover notification center with unread
// badge, scrollable feed, tabular-nums relative timestamps, mark-all-read.
export function NotificationBell() {
  const [items, setItems] = React.useState<NotificationItem[]>(seed)
  const unread = items.filter((i) => i.unread).length
  return <Popover>
    <PopoverTrigger asChild><Button variant="ghost" size="icon" className="relative h-10 w-10 md:h-9 md:w-9" aria-label={unread > 0 ? "Notifications, " + unread + " unread" : "Notifications"}><Bell className="h-4 w-4" />{unread > 0 ? <Badge variant="destructive" className="absolute -right-1 -top-1 h-4 min-w-4 px-1 text-[10px] tabular-nums">{unread}</Badge> : null}</Button></PopoverTrigger>
    <PopoverContent align="end" className="w-80 p-0">
      <div className="flex items-center justify-between border-b border-border px-4 py-3"><p className="text-sm font-semibold text-foreground">Notifications</p><Button variant="ghost" size="sm" onClick={() => setItems((xs) => xs.map((x) => ({ ...x, unread: false })))} disabled={unread === 0}>Mark all as read</Button></div>
      <ScrollArea className="max-h-80">
        <ul className="divide-y divide-border">
          {items.map((n) => <li key={n.id} className="flex gap-3 px-4 py-3">
            <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + DOT[n.tone]} aria-hidden="true" />
            <div className="min-w-0"><p className={"truncate text-sm " + (n.unread ? "font-medium text-foreground" : "text-foreground")}>{n.title}</p><p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{n.detail}</p><p className="mt-1 text-xs tabular-nums text-muted-foreground">{n.time}</p></div>
          </li>)}
        </ul>
      </ScrollArea>
    </PopoverContent>
  </Popover>
}

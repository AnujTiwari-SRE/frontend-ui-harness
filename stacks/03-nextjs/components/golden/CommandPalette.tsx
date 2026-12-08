"use client"
import * as React from "react"
import { FileText, LayoutDashboard, Search, Settings, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Kbd } from "@/components/golden/Kbd"

const ACTIONS = [
  { group: "Go to", items: [{ icon: LayoutDashboard, label: "Overview dashboard", href: "/", shortcut: "G O" }, { icon: Users, label: "Customers and invoices", href: "/customers", shortcut: "G C" }, { icon: Settings, label: "Workspace settings", href: "/settings", shortcut: "G S" }] },
  { group: "Actions", items: [{ icon: FileText, label: "Create invoice for a customer", href: "/customers", shortcut: "C I" }, { icon: Search, label: "Run verification on this workspace", href: "/dashboard", shortcut: "R V" }] },
]
// CommandPalette: global Cmd+K / Ctrl+K launcher on the CommandDialog
// primitive. Mount ONCE inside AppShell or PageHeader; CommandTrigger is the
// visible search button (data-command-trigger) that opens the same palette.
export function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v) } }
    const onOpen = () => setOpen(true)
    document.addEventListener("keydown", onKey)
    document.addEventListener("harness:open-command-palette", onOpen)
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("harness:open-command-palette", onOpen) }
  }, [])
  const go = (href: string) => { setOpen(false); window.location.href = href }
  return <CommandDialog open={open} onOpenChange={setOpen}>
    <CommandInput placeholder="Search pages and actions..." />
    <CommandList>
      <CommandEmpty>No results for that search.</CommandEmpty>
      {ACTIONS.map((g) => <CommandGroup key={g.group} heading={g.group}>{g.items.map((i) => <CommandItem key={i.label} onSelect={() => go(i.href)}><i.icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" /><span className="flex-1">{i.label}</span><Kbd>{i.shortcut}</Kbd></CommandItem>)}</CommandGroup>)}
    </CommandList>
  </CommandDialog>
}
export function CommandTrigger({ className }: { className?: string }) {
  const open = () => document.dispatchEvent(new Event("harness:open-command-palette"))
  return <Button type="button" variant="outline" data-command-trigger onClick={open} aria-label="Open command palette" className={"h-10 w-full justify-between gap-2 text-muted-foreground md:h-9 md:w-56 " + (className || "")}>
    <span className="flex items-center gap-2"><Search className="h-4 w-4" aria-hidden="true" />Search...</span>
    <span className="flex items-center gap-1"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
  </Button>
}

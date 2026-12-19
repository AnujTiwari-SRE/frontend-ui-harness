"use client"
import * as React from "react"
import { Moon, Sun, Menu, LayoutDashboard, Users, Settings, CircleUserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "@/components/ui/sheet"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { CommandPalette, CommandTrigger } from "@/components/golden/CommandPalette"
import { useTheme } from "@/lib/theme"
const NAV = [{ label: "Overview", icon: LayoutDashboard, active: true }, { label: "Customers", icon: Users, active: false }, { label: "Settings", icon: Settings, active: false }]
function NavLinks() { return <nav className="space-y-1" aria-label="Primary">{NAV.map(n => <a key={n.label} href="#" aria-current={n.active ? "page" : undefined} className={n.active ? "flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground" : "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"}><n.icon className="h-4 w-4" />{n.label}</a>)}</nav> }
export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { resolvedTheme, toggle } = useTheme()
  const dark = resolvedTheme === "dark"
  return <TooltipProvider><CommandPalette /><div className="min-h-dvh bg-background text-foreground">
    <div className="mx-auto flex w-full max-w-7xl">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-border bg-surface p-4 md:block"><p className="px-2 text-base font-semibold text-foreground">Northwind Ops</p><p className="px-2 pb-6 text-sm text-muted-foreground">Revenue operations</p><NavLinks /></aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Sheet><SheetTrigger asChild><Button variant="outline" size="sm" className="md:hidden" aria-label="Open navigation menu"><Menu className="h-4 w-4" /></Button></SheetTrigger>
            <SheetContent side="left"><p className="text-base font-semibold text-foreground">Northwind Ops</p><NavLinks /><SheetClose asChild><Button variant="outline">Close menu</Button></SheetClose></SheetContent></Sheet>
            <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{title}</h1></div>
          <div className="flex items-center gap-2">
            <CommandTrigger className="hidden max-w-56 lg:inline-flex" /><Tooltip><TooltipTrigger asChild><Button variant="outline" size="sm" data-theme-toggle onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}<span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span></Button></TooltipTrigger><TooltipContent>Switch to {dark ? "light" : "dark"} theme</TooltipContent></Tooltip>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="sm" aria-label="Account menu"><CircleUserRound className="h-5 w-5" /><span className="hidden sm:inline">Aria Mehta</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end"><DropdownMenuLabel>Aria Mehta — Bloom Studio</DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem>Profile settings</DropdownMenuItem><DropdownMenuItem>Billing and plans</DropdownMenuItem><DropdownMenuItem>Notification preferences</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          </div></header>
        <main className="space-y-8 px-4 py-6 sm:px-6">{children}</main></div>
    </div><Toaster /></div></TooltipProvider>
}

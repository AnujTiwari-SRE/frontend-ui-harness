import * as React from "react"
import { Moon, Sun, Menu, LayoutDashboard, Layers, CircleUserRound, type LucideIcon } from "lucide-react"
import { Button } from "../ui/button"
import { Sheet, SheetTrigger, SheetContent, SheetClose } from "../ui/sheet"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "../ui/dropdown-menu"
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip"
import { Toaster } from "../ui/sonner"
import { CommandPalette, CommandTrigger } from "./CommandPalette"
import { useTheme } from "../../lib/theme"

// AppShell (v18 neutral starter): brand, user and nav come from props with
// domain-free defaults — no baked product identity. Pass your product's
// name, signed-in user and routes; the defaults exist so a fresh scaffold
// renders honestly as a starter, not as somebody else's invoicing app.
export type AppShellNavItem = { label: string; href: string; icon: LucideIcon; active?: boolean }
// Defaults point only at targets the neutral starter actually renders
// ("/" and the #items section in App.tsx) — no dead anchors (verify
// quality gate hard-fails them). Pass navItems for real routes.
const DEFAULT_NAV: AppShellNavItem[] = [
  { label: "Overview", href: "/", icon: LayoutDashboard, active: true },
  { label: "Items", href: "#items", icon: Layers },
]
const DEFAULT_ACCOUNT_ITEMS = ["Profile settings", "Billing and plans", "Notification preferences"]
function NavLinks({ items }: { items: AppShellNavItem[] }) {
  return <nav className="space-y-1" aria-label="Primary">{items.map(n => <a key={n.label} href={n.href} aria-current={n.active ? "page" : undefined} className={n.active ? "flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground" : "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"}><n.icon className="h-4 w-4" />{n.label}</a>)}</nav>
}
export function AppShell({ title, brand = "Your workspace", brandSubtitle, userName = "Account", userDetail, navItems = DEFAULT_NAV, accountItems = DEFAULT_ACCOUNT_ITEMS, children }: {
  title: string
  brand?: string
  brandSubtitle?: string
  userName?: string
  userDetail?: string
  navItems?: AppShellNavItem[]
  accountItems?: string[]
  children: React.ReactNode
}) {
  const { resolvedTheme, toggle } = useTheme()
  const dark = resolvedTheme === "dark"
  return <TooltipProvider><CommandPalette /><div className="min-h-dvh bg-background text-foreground">
    <div className="mx-auto flex w-full max-w-7xl">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 border-r border-border bg-surface p-4 md:block"><p className="px-2 text-base font-semibold text-foreground">{brand}</p>{brandSubtitle ? <p className="px-2 pb-6 text-sm text-muted-foreground">{brandSubtitle}</p> : <div className="pb-6" />}<NavLinks items={navItems} /></aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Sheet><SheetTrigger asChild><Button variant="outline" size="sm" className="md:hidden" aria-label="Open navigation menu"><Menu className="h-4 w-4" /></Button></SheetTrigger>
            <SheetContent side="left"><p className="text-base font-semibold text-foreground">{brand}</p><NavLinks items={navItems} /><SheetClose asChild><Button variant="outline">Close menu</Button></SheetClose></SheetContent></Sheet>
            <h1 className="text-xl font-semibold text-foreground sm:text-2xl">{title}</h1></div>
          <div className="flex items-center gap-2">
            <CommandTrigger className="hidden max-w-56 lg:inline-flex" /><Tooltip><TooltipTrigger asChild><Button variant="outline" size="sm" data-theme-toggle onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}<span className="hidden sm:inline">{dark ? "Light" : "Dark"}</span></Button></TooltipTrigger><TooltipContent>Switch to {dark ? "light" : "dark"} theme</TooltipContent></Tooltip>
            <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="sm" aria-label="Account menu"><CircleUserRound className="h-5 w-5" /><span className="hidden sm:inline">{userName}</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end"><DropdownMenuLabel>{userDetail ? userName + " — " + userDetail : userName}</DropdownMenuLabel><DropdownMenuSeparator />{accountItems.map(item => <DropdownMenuItem key={item}>{item}</DropdownMenuItem>)}<DropdownMenuSeparator /><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          </div></header>
        <main className="space-y-8 px-4 py-6 sm:px-6">{children}</main></div>
    </div><Toaster /></div></TooltipProvider>
}

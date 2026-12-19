import * as React from "react"
import { Menu, Moon, Sun } from "lucide-react"
import { Button } from "../ui/button"
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "../ui/sheet"
import { BrandMark } from "./BrandMark"
import { useTheme } from "../../lib/theme"

function ThemeToggle() {
  const { resolvedTheme, toggle } = useTheme()
  const dark = resolvedTheme === "dark"
  return <Button variant="ghost" size="icon" data-theme-toggle onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="h-10 w-10 md:h-9 md:w-9">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
}
// SiteHeader: sticky marketing/public top bar with dual-theme BrandMark,
// active nav, mobile Sheet drawer, theme toggle and primary/secondary CTAs.
// v18 neutral starter: brand, nav and CTA labels are props with domain-free
// defaults — pass your product's identity, don't inherit a demo's.
export type SiteNavItem = { label: string; href: string }
const DEFAULT_NAV: SiteNavItem[] = [
  { label: "Overview", href: "#overview" }, { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" }, { label: "Contact", href: "#contact" },
]
export function SiteHeader({ brand = "Your brand", navItems = DEFAULT_NAV, active = "Overview", primaryCta = "Get started", secondaryCta = "Sign in" }: {
  brand?: string
  navItems?: SiteNavItem[]
  active?: string
  primaryCta?: string
  secondaryCta?: string
}) {
  return <header className="sticky top-0 z-40 h-16 border-b border-border bg-background/85 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <a href="/" aria-label={brand + " home"} className="-my-1 py-1"><BrandMark name={brand} /></a>
      <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Primary">
        {navItems.map((n) => <a key={n.label} href={n.href} aria-current={n.label === active ? "page" : undefined} className={n.label === active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}>{n.label}</a>)}
      </nav>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Button variant="ghost" className="hidden sm:inline-flex">{secondaryCta}</Button>
        <Button className="hidden sm:inline-flex">{primaryCta}</Button>
        <Sheet>
          <SheetTrigger asChild><Button variant="ghost" size="icon" className="h-10 w-10 md:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></Button></SheetTrigger>
          <SheetContent side="right" className="space-y-4">
            <BrandMark name={brand} />
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {navItems.map((n) => <SheetClose asChild key={n.label}><a href={n.href} className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent">{n.label}</a></SheetClose>)}
            </nav>
            <div className="flex gap-2 pt-2"><Button variant="outline" className="flex-1">{secondaryCta}</Button><Button className="flex-1">{primaryCta}</Button></div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </header>
}

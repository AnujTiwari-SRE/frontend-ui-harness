// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "../../../lib/utils";
export type NotchNavLink = { label: string; href: string };
export type NotchNavbarProps = { brand?: ReactNode; links?: NotchNavLink[]; cta?: NotchNavLink; className?: string };
const defaults: NotchNavLink[] = [
  { label: "Product", href: "/product" }, { label: "Pricing", href: "/pricing" }, { label: "Docs", href: "/docs" },
];
/** Navbar with a cutout notch: the brand sits in a tab that dips below the bar. */
export function NotchNavbar({ brand = "Brand", links = defaults, cta = { label: "Get started", href: "/start" }, className }: NotchNavbarProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  return (
    <header className={cn("relative", className)}>
      <nav aria-label="Primary" className="relative flex items-center gap-4 rounded-[var(--radius-card)] border border-border bg-card px-5 py-3 shadow-sm">
        <ul className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((link, i) => (
            <li key={link.label}>
              <a href={link.href} onClick={() => setActive(i)} aria-current={active === i ? "page" : undefined}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active === i ? "bg-primary-subtle text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
          className="rounded-full p-2 text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:hidden">
          {open ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
        </button>
        <span aria-hidden className="flex-1 md:hidden" />
        {cta ? (
          <a href={cta.href} className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transition-none">
            {cta.label}
          </a>
        ) : null}
        <a href="/" aria-label="Home"
          className="absolute left-1/2 top-full z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-border bg-foreground px-5 py-2 text-sm font-semibold text-background shadow-lg outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
          <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
          {brand}
        </a>
      </nav>
      {open ? (
        <ul className="mt-8 space-y-1 rounded-[var(--radius-card)] border border-border bg-card p-3 shadow-md md:hidden">
          {links.map((link, i) => (
            <li key={link.label}>
              <a href={link.href} onClick={() => { setActive(i); setOpen(false); }}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
export default NotchNavbar;

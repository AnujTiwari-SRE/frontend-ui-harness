// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, Menu, X, ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type MegaMenuItem = { label: string; href: string; description?: string; icon?: ReactNode };
export type MegaMenuGroup = { label: string; items: MegaMenuItem[] };
export type MegaMenuNavbarProps = { brand?: ReactNode; groups?: MegaMenuGroup[]; links?: { label: string; href: string }[]; cta?: { label: string; href: string }; className?: string };
const defaults: MegaMenuGroup[] = [
  { label: "Product", items: [
    { label: "Overview", href: "/product", description: "What it does and who it is for" },
    { label: "Features", href: "/features", description: "The full capability list" },
    { label: "Integrations", href: "/integrations", description: "Connect your existing tools" },
    { label: "Changelog", href: "/changelog", description: "What shipped recently" },
  ] },
  { label: "Resources", items: [
    { label: "Documentation", href: "/docs", description: "Guides and API reference" },
    { label: "Blog", href: "/blog", description: "Notes from the team" },
    { label: "Community", href: "/community", description: "Ask questions, share builds" },
    { label: "Support", href: "/support", description: "Get help from a human" },
  ] },
];
/** SaaS navbar with rich mega-menu dropdowns and a mobile drawer. */
export function MegaMenuNavbar({ brand = "Brand", groups = defaults, links = [{ label: "Pricing", href: "/pricing" }], cta = { label: "Get started", href: "/start" }, className }: MegaMenuNavbarProps) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpenGroup(null); setMobileOpen(false); } };
    const onClick = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenGroup(null); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("mousedown", onClick); };
  }, []);
  return (
    <header ref={navRef} className={cn("relative rounded-[var(--radius-card)] border border-border bg-card shadow-sm", className)}>
      <nav aria-label="Primary" className="flex items-center gap-2 px-5 py-3">
        <a href="/" className="mr-3 text-base font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{brand}</a>
        <ul className="hidden items-center gap-1 lg:flex">
          {groups.map((group) => (
            <li key={group.label}>
              <button type="button" aria-expanded={openGroup === group.label} aria-haspopup="true"
                onClick={() => setOpenGroup(openGroup === group.label ? null : group.label)}
                onPointerEnter={() => setOpenGroup(group.label)}
                className={cn("inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  openGroup === group.label ? "bg-primary-subtle text-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                {group.label}
                <ChevronDown aria-hidden className={cn("h-3.5 w-3.5 transition-transform duration-300 motion-reduce:transition-none", openGroup === group.label && "rotate-180")} />
              </button>
            </li>
          ))}
          {links.map((link) => (
            <li key={link.label}>
              <a href={link.href} onPointerEnter={() => setOpenGroup(null)}
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a href={cta.href} className="ml-auto hidden rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:inline-block motion-reduce:transition-none">
          {cta.label}
        </a>
        <button type="button" onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="ml-auto rounded-full p-2 text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden">
          {mobileOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
        </button>
      </nav>
      {groups.map((group) => openGroup === group.label ? (
        <div key={group.label} onPointerLeave={() => setOpenGroup(null)}
          className="absolute inset-x-3 top-full z-40 mt-2 hidden rounded-[var(--radius-card)] border border-border bg-popover p-4 text-popover-foreground shadow-lg lg:block motion-safe:animate-[v-mega-in_240ms_cubic-bezier(0.22,1,0.36,1)]">
          <style>{`@keyframes v-mega-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>
          <ul className="grid grid-cols-2 gap-1">
            {group.items.map((item) => (
              <li key={item.label}>
                <a href={item.href} className="group flex items-start gap-3 rounded-[var(--radius-control)] p-3 outline-none transition-colors hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring">
                  {item.icon ? <span aria-hidden className="mt-0.5 text-primary">{item.icon}</span> : null}
                  <span>
                    <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                      {item.label}
                      <ArrowRight aria-hidden className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-[transform,opacity] duration-200 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none" />
                    </span>
                    {item.description ? <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{item.description}</span> : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null)}
      {mobileOpen ? (
        <div className="border-t border-border p-4 lg:hidden">
          {groups.map((group) => (
            <div key={group.label} className="mb-3">
              <p className="px-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{group.label}</p>
              <ul className="mt-1">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="block rounded-md px-2 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {links.map((link) => (
            <a key={link.label} href={link.href} className="block rounded-md px-2 py-2 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{link.label}</a>
          ))}
        </div>
      ) : null}
    </header>
  );
}
export default MegaMenuNavbar;

import type { ReactNode } from "react"
import { BrandMark } from "./BrandMark"

// SiteFooter: multi-column footer on the surface tier.
// v18 neutral starter: brand, tagline, link groups and copyright holder are
// props with domain-free defaults. The status pill is NOT rendered by
// default — an "all systems operational" claim needs a real status source;
// pass one via children when you have it.
export type FooterLinkGroup = { title: string; links: { label: string; href: string }[] }
const DEFAULT_GROUPS: FooterLinkGroup[] = [
  { title: "Product", links: [{ label: "Overview", href: "#overview" }, { label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }] },
  { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Contact", href: "#contact" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }] },
]
export function SiteFooter({ brand = "Your brand", tagline = "A short line about what you do and who it is for.", linkGroups = DEFAULT_GROUPS, copyrightHolder, children }: {
  brand?: string
  tagline?: string
  linkGroups?: FooterLinkGroup[]
  copyrightHolder?: string
  children?: ReactNode
}) {
  const year = new Date().getFullYear()
  return <footer className="border-t border-border bg-surface">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 text-sm sm:px-6 md:grid-cols-5 lg:px-8">
      <div className="col-span-2 space-y-3"><BrandMark name={brand} /><p className="max-w-xs text-muted-foreground">{tagline}</p>{children}</div>
      {linkGroups.map((g) => <nav key={g.title} aria-label={g.title + " links"}><p className="font-medium text-foreground">{g.title}</p><ul className="mt-3 space-y-2 text-muted-foreground">{g.links.map((l) => <li key={l.label}><a href={l.href} className="block py-2 hover:text-foreground">{l.label}</a></li>)}</ul></nav>)}
    </div>
    <div className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8"><p>© {year} {copyrightHolder ?? brand}. All rights reserved.</p><p><a href="/privacy" className="inline-block py-2 hover:text-foreground">Privacy</a> · <a href="/terms" className="inline-block py-2 hover:text-foreground">Terms</a></p></div></div>
  </footer>
}

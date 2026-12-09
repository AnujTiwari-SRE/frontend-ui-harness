"use client"
import type { ReactNode } from "react"
import { BrandMark } from "@/components/golden/BrandMark"
import { StatusWidget } from "@/components/golden/StatusWidget"
import { footerLinkGroups } from "@/lib/data"

// SiteFooter: multi-column footer on the surface tier, with a StatusWidget
// slot (pass your own via children, or use the default operational pill).
export function SiteFooter({ children }: { children?: ReactNode }) {
  return <footer className="border-t border-border bg-surface">
    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 text-sm sm:px-6 md:grid-cols-5 lg:px-8">
      <div className="col-span-2 space-y-3"><BrandMark /><p className="max-w-xs text-muted-foreground">Revenue operations for Indian services businesses.</p>{children || <StatusWidget status="operational" latencyMs={182} />}</div>
      {footerLinkGroups.map((g) => <nav key={g.title} aria-label={g.title + " links"}><p className="font-medium text-foreground">{g.title}</p><ul className="mt-3 space-y-2 text-muted-foreground">{g.links.map((l) => <li key={l.label}><a href={l.href} className="block py-2 hover:text-foreground">{l.label}</a></li>)}</ul></nav>)}
    </div>
    <div className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8"><p>© 2026 Ciago Technologies. All rights reserved.</p><p><a href="/privacy" className="inline-block py-2 hover:text-foreground">Privacy</a> · <a href="/terms" className="inline-block py-2 hover:text-foreground">Terms</a> · <a href="/security" className="inline-block py-2 hover:text-foreground">Security</a></p></div></div>
  </footer>
}

"use client"
import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { SiteHeader } from "@/components/golden/SiteHeader"
import { SiteFooter } from "@/components/golden/SiteFooter"

export type TocItem = { id: string; label: string }
// ProseLayout: legal/docs/changelog pages — eyebrow badge, fluid H1,
// tabular-nums updated date, sticky desktop TOC, max-w-prose reading column.
export function ProseLayout({ eyebrow, title, updated, toc = [], children }: { eyebrow: string; title: string; updated: string; toc?: TocItem[]; children: ReactNode }) {
  return <div className="min-h-dvh bg-background text-foreground">
    <SiteHeader active="" />
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[1fr_240px]">
        <article className="min-w-0">
          <Badge variant="secondary">{eyebrow}</Badge>
          <h1 className="mt-4 text-[length:var(--text-h1)] font-semibold tracking-[-0.02em] leading-[1.15]">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated <span className="tabular-nums">{updated}</span></p>
          <div className="mt-8 max-w-prose space-y-4 text-base leading-[1.65] text-foreground">{children}</div>
        </article>
        {toc.length > 0 ? <aside className="hidden lg:block"><nav className="sticky top-24 space-y-1 text-sm" aria-label="On this page"><p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">On this page</p>{toc.map((i) => <a key={i.id} href={"#" + i.id} className="block rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground">{i.label}</a>)}</nav></aside> : null}
      </div>
    </main>
    <SiteFooter />
  </div>
}

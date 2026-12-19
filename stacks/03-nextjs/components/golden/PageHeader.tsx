"use client"
import type { ReactNode } from "react"
import { Moon, Sun } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CommandPalette, CommandTrigger } from "@/components/golden/CommandPalette"
import { useTheme } from "@/lib/theme"

export type PageHeaderStatus = "live" | "idle" | "warning" | "error"
const DOT: Record<PageHeaderStatus, string> = { live: "bg-success", idle: "bg-muted-foreground", warning: "bg-warning", error: "bg-destructive" }

function ThemeToggleButton() { const { resolvedTheme, toggle } = useTheme(); const dark = resolvedTheme === "dark"; return <Button variant="ghost" size="icon" data-theme-toggle onClick={toggle} aria-pressed={dark} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"} className="h-9 w-9">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button> }

export function PageHeader({ title, status, statusLabel, context = [], children }: { title: string; status?: PageHeaderStatus; statusLabel?: string; context?: string[]; children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-card/85 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {status ? <span className={"h-2 w-2 shrink-0 rounded-full " + DOT[status]} role="status" aria-label={statusLabel || status} /> : null}
        <h1 className="min-w-0 truncate text-base font-semibold text-foreground">{title}</h1>
        {context.map((c) => (
          <span key={c} className="hidden rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-muted-foreground md:inline-block">{c}</span>
        ))}
        {statusLabel ? <Badge variant="secondary" className="hidden sm:inline-flex">{statusLabel}</Badge> : null}
      </div>
      <div className="flex shrink-0 items-center gap-2"><CommandTrigger className="hidden w-44 lg:inline-flex" /><ThemeToggleButton />{children}</div><CommandPalette />
    </header>
  )
}

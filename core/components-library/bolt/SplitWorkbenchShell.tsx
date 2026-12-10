import * as React from "react"
import {
  PanelBottom,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react"
import { cn } from "../../../lib/utils"

export interface WorkbenchTab {
  id: string
  label: string
  content: React.ReactNode
}

export interface SplitWorkbenchShellProps {
  rail: React.ReactNode
  railLabel?: string
  tabs: WorkbenchTab[]
  defaultTab?: string
  consoleContent?: React.ReactNode
  consoleLabel?: string
  className?: string
}

export function SplitWorkbenchShell({
  rail,
  railLabel = "Explorer",
  tabs,
  defaultTab,
  consoleContent,
  consoleLabel = "Console",
  className,
}: SplitWorkbenchShellProps) {
  const [railOpen, setRailOpen] = React.useState(true)
  const [consoleOpen, setConsoleOpen] = React.useState(false)
  const [activeTab, setActiveTab] = React.useState(
    defaultTab ?? tabs[0]?.id ?? ""
  )
  const active = tabs.find((t) => t.id === activeTab) ?? tabs[0]

  const railBody = (
    <div className="flex h-full flex-col">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-border px-4">
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          {railLabel}
        </span>
        <button
          type="button"
          onClick={() => setRailOpen(false)}
          aria-label="Close sidebar"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto p-4">{rail}</div>
    </div>
  )

  return (
    <div
      className={cn(
        "flex h-dvh flex-col overflow-hidden bg-background text-foreground",
        className
      )}
    >
      <div className="relative flex min-h-0 flex-1">
        {/* Desktop rail: grid column toggled by class, no width animation */}
        {railOpen ? (
          <aside
            aria-label={railLabel}
            className="hidden w-64 shrink-0 border-r border-border bg-surface md:block"
          >
            {railBody}
          </aside>
        ) : null}

        {/* Mobile rail: overlay drawer sliding on transform */}
        <div
          aria-hidden={!railOpen}
          className={cn(
            "fixed inset-0 z-40 bg-background/80 backdrop-blur-[var(--surface-blur)] transition-opacity duration-200 md:hidden",
            railOpen ? "opacity-100" : "pointer-events-none opacity-0"
          )}
          onClick={() => setRailOpen(false)}
        />
        <aside
          aria-label={railLabel}
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-surface shadow-lg transition-transform duration-200 motion-reduce:transition-none md:hidden",
            railOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {railBody}
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-card px-3">
            <button
              type="button"
              onClick={() => setRailOpen((v) => !v)}
              aria-label={railOpen ? "Hide sidebar" : "Show sidebar"}
              aria-pressed={railOpen}
              className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {railOpen ? (
                <PanelLeftClose className="h-4 w-4" aria-hidden />
              ) : (
                <PanelLeftOpen className="h-4 w-4" aria-hidden />
              )}
            </button>
            <div
              role="tablist"
              aria-label="Open files"
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active?.id === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "h-8 shrink-0 rounded-md px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active?.id === tab.id
                      ? "bg-accent font-medium text-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {consoleContent ? (
              <button
                type="button"
                onClick={() => setConsoleOpen((v) => !v)}
                aria-label={consoleOpen ? "Hide console" : "Show console"}
                aria-pressed={consoleOpen}
                className={cn(
                  "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  consoleOpen
                    ? "bg-accent text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <PanelBottom className="h-4 w-4" aria-hidden />
              </button>
            ) : null}
          </div>

          <div
            role="tabpanel"
            aria-label={active?.label}
            className="min-h-0 flex-1 overflow-auto"
          >
            {active ? (
              active.content
            ) : (
              <p className="p-5 text-sm text-muted-foreground">
                Nothing open. Pick a tab to start working.
              </p>
            )}
          </div>

          {consoleContent ? (
            <section
              aria-label={consoleLabel}
              className={cn(
                "shrink-0 overflow-hidden border-t border-border bg-surface transition-transform duration-200 motion-reduce:transition-none",
                consoleOpen
                  ? "max-h-56 translate-y-0"
                  : "max-h-0 translate-y-2 border-t-0 opacity-0"
              )}
            >
              <div className="flex h-9 items-center border-b border-border px-4">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  {consoleLabel}
                </span>
              </div>
              <div className="max-h-44 overflow-auto p-4 font-mono text-xs leading-5 text-muted-foreground">
                {consoleContent}
              </div>
            </section>
          ) : null}
        </main>
      </div>
    </div>
  )
}

export default SplitWorkbenchShell

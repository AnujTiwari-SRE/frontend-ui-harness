"use client"
import type { ReactNode } from "react"

export function SplitWorkspace({ children, inspector, composer }: { children: ReactNode; inspector?: ReactNode; composer?: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-3.5rem)] grid-cols-1 lg:grid-cols-[1fr_360px]">
      <div className="flex min-h-0 flex-col">
        <div className="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6">{children}</div>
        {composer ? (
          <div data-sticky-composer className="shrink-0 border-t border-border bg-card p-4">{composer}</div>
        ) : null}
      </div>
      {inspector ? (
        <aside className="space-y-6 overflow-y-auto border-t border-border bg-surface p-5 lg:border-l lg:border-t-0">{inspector}</aside>
      ) : null}
    </div>
  )
}

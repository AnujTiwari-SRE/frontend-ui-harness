"use client"
import type { ReactNode } from "react"
import { cn } from "../../lib/utils"

// Kbd: semantic keyboard-shortcut pill (⌘K, Ctrl+K, Esc, arrows).
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return <kbd className={cn("inline-flex h-5 items-center gap-1 rounded border border-border bg-surface px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground", className)}>{children}</kbd>
}

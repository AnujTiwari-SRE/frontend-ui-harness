"use client"
import * as React from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

// InlineEditableText: click or Enter to edit a heading/label in place.
// Enter and blur commit, Escape reverts. The hover border is the affordance;
// the committed value only changes through onCommit (controlled).
export function InlineEditableText({ value, onCommit, className, ariaLabel }: { value: string; onCommit: (next: string) => void; className?: string; ariaLabel?: string }) {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState(value)
  React.useEffect(() => { if (!editing) setDraft(value) }, [value, editing])
  const commit = () => { setEditing(false); if (draft.trim() && draft !== value) onCommit(draft.trim()) }
  if (editing) {
    return <Input autoFocus value={draft} aria-label={ariaLabel || "Edit text"} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
      onKeyDown={(e) => { if (e.key === "Enter") commit(); if (e.key === "Escape") { setDraft(value); setEditing(false) } }}
      className={cn("h-9", className)} />
  }
  return <button type="button" onClick={() => setEditing(true)} aria-label={(ariaLabel || "Edit") + ": " + value}
    className={cn("min-w-0 truncate rounded-md border border-transparent px-2 py-1 text-left transition-[border-color] duration-150 hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
    {value}
  </button>
}

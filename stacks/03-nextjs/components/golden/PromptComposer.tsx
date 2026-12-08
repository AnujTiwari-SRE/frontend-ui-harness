"use client"
import * as React from "react"
import { ArrowUp, Paperclip } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const SUGGESTIONS = ["Summarise failed payments this week", "Draft a reminder for INV-2039", "Export the January ledger as CSV"]
// PromptComposer: auto-growing AI/command composer — attachment slot, mode
// pill, suggested prompt chips, Enter submits / Shift+Enter adds a newline.
// Sits in the pinned bottom slot of SplitWorkspace (data-sticky-composer).
export function PromptComposer({ onSubmit, mode = "Ask" }: { onSubmit?: (text: string) => void; mode?: string }) {
  const [text, setText] = React.useState("")
  const wrapRef = React.useRef<HTMLDivElement>(null)
  const area = () => wrapRef.current?.querySelector("textarea") || null
  const grow = () => { const el = area(); if (el) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 160) + "px" } }
  const submit = () => { const value = text.trim(); if (!value) return; onSubmit?.(value); setText(""); requestAnimationFrame(grow) }
  return <div data-sticky-composer className="shrink-0 border-t border-border bg-card p-3">
    <div className="flex flex-wrap gap-2 pb-2">{SUGGESTIONS.map((s) => <button key={s} type="button" onClick={() => { setText(s); area()?.focus() }} className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground transition-[color,border-color] duration-150 hover:border-border-strong hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{s}</button>)}</div>
    <div className="flex items-end gap-2">
      <Button type="button" variant="ghost" size="icon" className="h-10 w-10 shrink-0 md:h-9 md:w-9" aria-label="Attach a file"><Paperclip className="h-4 w-4" aria-hidden="true" /></Button>
      <div ref={wrapRef} className="flex flex-1"><Textarea value={text} rows={1} onChange={(e) => { setText(e.target.value); grow() }}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit() } }}
        placeholder="Ask about invoices, customers, payouts..." aria-label="Prompt" className="max-h-40 min-h-10 flex-1 resize-none" /></div>
      <Badge variant="secondary" className="mb-2 hidden shrink-0 sm:inline-flex">{mode}</Badge>
      <Button type="button" size="icon" onClick={submit} disabled={!text.trim()} aria-label="Send prompt" className="h-10 w-10 shrink-0 md:h-9 md:w-9"><ArrowUp className="h-4 w-4" aria-hidden="true" /></Button>
    </div>
    <p className="pt-2 text-xs text-muted-foreground">Enter to send, Shift+Enter for a new line.</p>
  </div>
}

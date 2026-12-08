"use client"
import * as React from "react"
import { Check, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// CopyButton: copies a value with a 1500ms Copy -> Check micro-feedback.
// Use on any ID, token, URL or code block. Falls back silently-free: a
// failed clipboard write keeps the Copy icon (no fake success state).
export function CopyButton({ value, label, className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch { setCopied(false) }
  }
  return <Button type="button" variant="ghost" size="sm" onClick={onCopy} aria-label={copied ? "Copied" : "Copy " + (label || value)} className={cn("gap-1.5", className)}>
    {copied ? <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
    {label ? <span>{copied ? "Copied" : label}</span> : null}
  </Button>
}

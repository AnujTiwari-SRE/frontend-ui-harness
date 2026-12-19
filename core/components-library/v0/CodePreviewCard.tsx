import * as React from "react"
import { Check, Copy, FileCode2 } from "lucide-react"
import { cn } from "../../../lib/utils"

export type CodePreviewVariant = "void" | "porcelain" | "hairline" | "elevated"

export interface CodePreviewCardProps {
  title?: string
  language: string
  code: string
  variant?: CodePreviewVariant
  showLineNumbers?: boolean
  className?: string
}

const variantClasses: Record<CodePreviewVariant, string> = {
  void: "bg-background text-foreground border-border",
  porcelain: "bg-card text-foreground border-border",
  hairline: "bg-surface text-foreground border-border shadow-none",
  elevated: "bg-elevated text-foreground border-border-strong shadow-md",
}

export function CodePreviewCard({
  title,
  language,
  code,
  variant = "hairline",
  showLineNumbers = true,
  className,
}: CodePreviewCardProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      timer.current = window.setTimeout(() => setCopied(false), 1600)
    } catch (err) {
      console.error("Copy failed", err)
      setCopied(false)
    }
  }

  const lines = code.replace(/\n$/, "").split("\n")

  return (
    <figure
      className={cn(
        "overflow-hidden rounded-lg border shadow-sm",
        variantClasses[variant],
        className
      )}
    >
      <figcaption className="flex items-center gap-3 border-b border-border bg-surface px-4 py-2.5">
        <FileCode2 className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
          {title ?? "Snippet"}
        </span>
        <span className="rounded-sm border border-primary-border bg-primary-subtle px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-primary">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={copied ? "Copied" : "Copy code"}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-success" aria-hidden />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
        <span aria-live="polite" className="sr-only">
          {copied ? "Code copied to clipboard" : ""}
        </span>
      </figcaption>
      <div className="overflow-auto">
        <pre className="min-w-max px-0 py-3 font-mono text-sm leading-6 text-foreground">
          <code>
            {lines.map((line, i) => (
              <span key={i} className="flex">
                {showLineNumbers ? (
                  <span
                    aria-hidden
                    className="w-12 shrink-0 select-none pr-4 text-right tabular-nums text-muted-foreground/70"
                  >
                    {i + 1}
                  </span>
                ) : (
                  <span className="w-4 shrink-0" aria-hidden />
                )}
                <span className="pr-4">{line === "" ? " " : line}</span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </figure>
  )
}

export default CodePreviewCard

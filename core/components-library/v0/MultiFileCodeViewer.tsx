import * as React from "react"
import { Check, Copy, FileCode2 } from "lucide-react"
import { cn } from "../../../lib/utils"

export interface CodeFile {
  name: string
  language: string
  code: string
}

export interface MultiFileCodeViewerProps {
  files: CodeFile[]
  defaultFile?: string
  showLineNumbers?: boolean
  className?: string
  onFileChange?: (name: string) => void
}

export function MultiFileCodeViewer({
  files,
  defaultFile,
  showLineNumbers = true,
  className,
  onFileChange,
}: MultiFileCodeViewerProps) {
  const [activeName, setActiveName] = React.useState(
    defaultFile ?? files[0]?.name ?? ""
  )
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const active = files.find((f) => f.name === activeName) ?? files[0]

  const selectFile = (name: string) => {
    setActiveName(name)
    setCopied(false)
    onFileChange?.(name)
  }

  const handleCopy = async () => {
    if (!active) return
    try {
      await navigator.clipboard.writeText(active.code)
      setCopied(true)
      timer.current = window.setTimeout(() => setCopied(false), 1600)
    } catch (err) {
      console.error("Copy failed", err)
      setCopied(false)
    }
  }

  if (!active) {
    return (
      <div
        className={cn(
          "rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground",
          className
        )}
      >
        No files to show yet. Add a file to start reviewing code.
      </div>
    )
  }

  const lines = active.code.replace(/\n$/, "").split("\n")

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card shadow-sm",
        className
      )}
    >
      <div
        role="tablist"
        aria-label="Files"
        className="flex items-center gap-1 overflow-x-auto border-b border-border bg-surface px-2 py-1.5"
      >
        {files.map((file) => {
          const selected = file.name === active.name
          return (
            <button
              key={file.name}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => selectFile(file.name)}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden />
              {file.name}
            </button>
          )
        })}
        <div className="ml-auto flex shrink-0 items-center gap-2 pl-2">
          <span className="rounded-sm border border-primary-border bg-primary-subtle px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-wide text-primary">
            {active.language}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={copied ? "Copied" : `Copy ${active.name}`}
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-success" aria-hidden />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden />
            )}
            {copied ? "Copied" : "Copy"}
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? `${active.name} copied to clipboard` : ""}
          </span>
        </div>
      </div>
      <div role="tabpanel" aria-label={active.name} className="overflow-auto bg-background">
        <pre className="min-w-max py-3 font-mono text-sm leading-6 text-foreground">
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
    </div>
  )
}

export default MultiFileCodeViewer

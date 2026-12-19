import * as React from "react"
import { Columns2, Rows3 } from "lucide-react"
import { cn } from "../../../lib/utils"

export type DiffLineType = "context" | "add" | "remove"

export interface DiffLine {
  left?: string
  right?: string
  type: DiffLineType
}

export interface SplitDiffViewerProps {
  lines: DiffLine[]
  defaultMode?: "split" | "unified"
  leftLabel?: string
  rightLabel?: string
  className?: string
}

const rowTone: Record<DiffLineType, string> = {
  context: "",
  add: "bg-success-subtle",
  remove: "bg-destructive-subtle",
}

const signFor: Record<DiffLineType, string> = {
  context: " ",
  add: "+",
  remove: "−",
}

export function SplitDiffViewer({
  lines,
  defaultMode = "split",
  leftLabel = "Before",
  rightLabel = "After",
  className,
}: SplitDiffViewerProps) {
  const [mode, setMode] = React.useState<"split" | "unified">(defaultMode)

  let leftNo = 0
  let rightNo = 0
  const numbered = lines.map((line) => {
    const entry = {
      line,
      leftNo: line.type === "add" ? undefined : ++leftNo,
      rightNo: line.type === "remove" ? undefined : ++rightNo,
    }
    return entry
  })

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card shadow-sm",
        className
      )}
    >
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-2">
        <span className="font-mono text-xs text-muted-foreground">
          {leftLabel} → {rightLabel}
        </span>
        <span className="font-mono text-xs tabular-nums text-muted-foreground">
          {lines.filter((l) => l.type === "add").length} additions ·{" "}
          {lines.filter((l) => l.type === "remove").length} removals
        </span>
        <div
          role="group"
          aria-label="Diff layout"
          className="ml-auto flex items-center gap-1 rounded-lg bg-muted p-1"
        >
          <button
            type="button"
            aria-pressed={mode === "split"}
            aria-label="Side by side"
            onClick={() => setMode("split")}
            className={cn(
              "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              mode === "split"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Columns2 className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-pressed={mode === "unified"}
            aria-label="Unified"
            onClick={() => setMode("unified")}
            className={cn(
              "rounded-md p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              mode === "unified"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Rows3 className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto" data-table-scroll>
        {mode === "split" ? (
          <table className="w-full border-collapse font-mono text-[13px] leading-6">
            <tbody>
              {numbered.map(({ line, leftNo: ln, rightNo: rn }, i) => (
                <tr key={i} className={rowTone[line.type]}>
                  <td className="w-10 select-none px-2 text-right align-top tabular-nums text-muted-foreground/70">
                    {ln ?? ""}
                  </td>
                  <td className="whitespace-pre px-3 align-top text-foreground">
                    {line.type === "add" ? "" : (line.left ?? "")}
                  </td>
                  <td className="w-10 select-none border-l border-border px-2 text-right align-top tabular-nums text-muted-foreground/70">
                    {rn ?? ""}
                  </td>
                  <td className="whitespace-pre px-3 align-top text-foreground">
                    {line.type === "remove" ? "" : (line.right ?? "")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full border-collapse font-mono text-[13px] leading-6">
            <tbody>
              {numbered.map(({ line, leftNo: ln, rightNo: rn }, i) => {
                const text =
                  line.type === "remove"
                    ? (line.left ?? "")
                    : (line.right ?? line.left ?? "")
                return (
                  <tr key={i} className={rowTone[line.type]}>
                    <td className="w-10 select-none px-2 text-right align-top tabular-nums text-muted-foreground/70">
                      {ln ?? ""}
                    </td>
                    <td className="w-10 select-none px-2 text-right align-top tabular-nums text-muted-foreground/70">
                      {rn ?? ""}
                    </td>
                    <td
                      aria-hidden
                      className={cn(
                        "w-6 select-none px-1 text-center align-top",
                        line.type === "add"
                          ? "text-success"
                          : line.type === "remove"
                            ? "text-destructive"
                            : "text-muted-foreground"
                      )}
                    >
                      {signFor[line.type]}
                    </td>
                    <td className="whitespace-pre px-2 align-top text-foreground">
                      {text}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        {lines.length === 0 ? (
          <p className="px-4 py-6 text-center font-sans text-sm text-muted-foreground">
            No differences. Both versions are identical.
          </p>
        ) : null}
      </div>
    </div>
  )
}

export default SplitDiffViewer

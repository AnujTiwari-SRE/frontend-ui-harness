import * as React from "react"
import { ArrowUp, Loader2, Paperclip, X } from "lucide-react"
import { cn } from "../../../lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select"

export interface ComposerFile {
  id: string
  label: string
}

export interface ComposerModel {
  value: string
  label: string
}

export interface PromptComposerBarProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onSubmit: (value: string) => void
  files?: ComposerFile[]
  onRemoveFile?: (id: string) => void
  onAttach?: () => void
  models?: ComposerModel[]
  model?: string
  onModelChange?: (value: string) => void
  placeholder?: string
  submitting?: boolean
  className?: string
}

export function PromptComposerBar({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  files = [],
  onRemoveFile,
  onAttach,
  models,
  model,
  onModelChange,
  placeholder = "Describe the change you want to make…",
  submitting = false,
  className,
}: PromptComposerBarProps) {
  const [internal, setInternal] = React.useState(defaultValue)
  const text = value ?? internal
  const areaRef = React.useRef<HTMLTextAreaElement>(null)

  const setText = (next: string) => {
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  const autoGrow = React.useCallback(() => {
    const el = areaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }, [])

  React.useEffect(() => {
    autoGrow()
  }, [text, autoGrow])

  const canSubmit = text.trim().length > 0 && !submitting

  const submit = () => {
    if (!canSubmit) return
    onSubmit(text.trim())
  }

  return (
    <div
      data-sticky-composer
      className={cn(
        "rounded-xl border border-border-strong bg-card shadow-md focus-within:ring-2 focus-within:ring-ring",
        className
      )}
    >
      {files.length > 0 ? (
        <ul className="flex flex-wrap gap-2 px-3 pt-3" aria-label="Attached files">
          {files.map((file) => (
            <li
              key={file.id}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface py-1 pl-2.5 pr-1 text-xs text-foreground"
            >
              <Paperclip className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
              <span className="min-w-0 max-w-40 truncate">{file.label}</span>
              <button
                type="button"
                onClick={() => onRemoveFile?.(file.id)}
                aria-label={`Remove ${file.label}`}
                className="rounded-sm p-0.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <textarea
        ref={areaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onInput={autoGrow}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            submit()
          }
        }}
        rows={1}
        placeholder={placeholder}
        aria-label="Prompt"
        className="max-h-[200px] w-full resize-none overflow-y-auto bg-transparent px-4 pb-2 pt-3 text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
      />
      <div className="flex items-center gap-2 px-3 pb-3">
        {onAttach ? (
          <button
            type="button"
            onClick={onAttach}
            aria-label="Attach a file"
            className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Paperclip className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
        {models && models.length > 0 ? (
          <Select value={model} onValueChange={(v) => onModelChange?.(v)}>
            <SelectTrigger
              aria-label="Model"
              className="h-8 w-auto gap-2 border-border bg-surface font-mono text-xs"
            >
              <SelectValue placeholder="Pick a model" />
            </SelectTrigger>
            <SelectContent>
              {models.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          aria-label="Send prompt"
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <ArrowUp className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>
    </div>
  )
}

export default PromptComposerBar

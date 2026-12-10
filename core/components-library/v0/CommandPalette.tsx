import * as React from "react"
import { Search, X } from "lucide-react"
import { cn } from "../../../lib/utils"

export interface CommandItem {
  id: string
  label: string
  hint?: string
  onSelect: () => void
}

export interface CommandGroup {
  group: string
  items: CommandItem[]
}

export interface CommandPaletteProps {
  groups: CommandGroup[]
  triggerLabel?: string
  placeholder?: string
  className?: string
  renderItem?: (item: CommandItem, active: boolean) => React.ReactNode
}

interface FlatItem extends CommandItem {
  group: string
}

export function CommandPalette({
  groups,
  triggerLabel = "Search or run a command",
  placeholder = "Type a command or search…",
  className,
  renderItem,
}: CommandPaletteProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const idBase = React.useId()

  const flat: FlatItem[] = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return groups.flatMap((g) =>
      g.items
        .filter(
          (item) =>
            q === "" ||
            item.label.toLowerCase().includes(q) ||
            g.group.toLowerCase().includes(q)
        )
        .map((item) => ({ ...item, group: g.group }))
    )
  }, [groups, query])

  const visibleGroups = React.useMemo(() => {
    const map = new Map<string, FlatItem[]>()
    for (const item of flat) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return [...map.entries()]
  }, [flat])

  const close = React.useCallback(() => {
    setOpen(false)
    setQuery("")
    setActiveIndex(0)
  }, [])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  React.useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 0)
      return () => window.clearTimeout(t)
    }
  }, [open ])

  React.useEffect(() => {
    setActiveIndex(0)
  }, [query])

  React.useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`
    )
    el?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const choose = (item: FlatItem) => {
    close()
    item.onSelect()
  }

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, flat.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === "Enter") {
      e.preventDefault()
      const item = flat[activeIndex]
      if (item) choose(item)
    } else if (e.key === "Escape") {
      e.preventDefault()
      close()
    }
  }

  let runningIndex = -1

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-9 w-full max-w-sm items-center gap-2 rounded-md border border-border bg-surface px-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-64"
        aria-haspopup="dialog"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-left">{triggerLabel}</span>
        <kbd className="pointer-events-none flex h-5 shrink-0 select-none items-center gap-0.5 rounded-sm border border-border-strong bg-card px-1.5 font-mono text-[11px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12dvh]"
          role="presentation"
        >
          <button
            type="button"
            aria-label="Close command palette"
            onClick={close}
            className="absolute inset-0 cursor-default bg-background/80 backdrop-blur-[var(--surface-blur)]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="relative w-full max-w-lg overflow-hidden rounded-xl border border-border-strong bg-popover shadow-lg"
            onKeyDown={onListKeyDown}
          >
            <div className="flex items-center gap-2 border-b border-border px-3">
              <Search
                className="h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                role="combobox"
                aria-expanded="true"
                aria-controls={`${idBase}-list`}
                aria-activedescendant={
                  flat[activeIndex] ? `${idBase}-${flat[activeIndex].id}` : undefined
                }
                className="h-12 w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div
              ref={listRef}
              id={`${idBase}-list`}
              role="listbox"
              aria-label="Commands"
              className="max-h-80 overflow-y-auto p-2"
            >
              {flat.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  No commands match “{query}”. Try a shorter search.
                </p>
              ) : (
                visibleGroups.map(([groupName, items]) => (
                  <div key={groupName} role="group" aria-label={groupName}>
                    <p className="px-2 pb-1 pt-2 font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
                      {groupName}
                    </p>
                    {items.map((item) => {
                      runningIndex += 1
                      const idx = runningIndex
                      const active = idx === activeIndex
                      return (
                        <button
                          key={item.id}
                          id={`${idBase}-${item.id}`}
                          data-index={idx}
                          role="option"
                          type="button"
                          aria-selected={active}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => choose(item)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors focus-visible:outline-none",
                            active
                              ? "bg-accent text-foreground"
                              : "text-foreground"
                          )}
                        >
                          {renderItem ? (
                            renderItem(item, active)
                          ) : (
                            <>
                              <span className="min-w-0 flex-1 truncate">
                                {item.label}
                              </span>
                              {item.hint ? (
                                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                                  {item.hint}
                                </span>
                              ) : null}
                            </>
                          )}
                        </button>
                      )
                    })}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default CommandPalette

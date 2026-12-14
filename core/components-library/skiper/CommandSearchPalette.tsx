import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CommandItem = { id: string; label: string; group: string; shortcut?: string; icon?: ReactNode; onSelect?: () => void };
export type CommandSearchPaletteProps = { items: CommandItem[]; triggerLabel?: string; hotkey?: string; className?: string };

export function CommandSearchPalette({ items, triggerLabel = "Search commands", hotkey = "f", className }: CommandSearchPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const results = useMemo(() => items.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase())), [items, query]);
  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of results) map.set(item.group, [...(map.get(item.group) ?? []), item]);
    return Array.from(map.entries());
  }, [results]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if (!typing && e.key.toLowerCase() === hotkey.toLowerCase() && !e.metaKey && !e.ctrlKey) { e.preventDefault(); setOpen(true); }
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hotkey]);
  useEffect(() => { if (open) { setQuery(""); setHighlight(0); inputRef.current?.focus(); } }, [open ]);

  const choose = (item: CommandItem) => { item.onSelect?.(); setOpen(false); };
  return (
    <div className={className}>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="flex w-full max-w-md items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Search aria-hidden className="h-4 w-4" />{triggerLabel}
        <kbd className="ml-auto rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] uppercase">{hotkey}</kbd>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 p-4 pt-[14dvh]" onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label={triggerLabel} initial={{ scale: reduce ? 1 : 0.97, y: reduce ? 0 : 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: reduce ? 1 : 0.97 }}
              className="w-full max-w-lg overflow-hidden rounded-[var(--radius-card)] border border-border bg-popover text-popover-foreground" style={{ boxShadow: "var(--shadow-xl)" }}
              onClick={(e) => e.stopPropagation()}>
              <label className="flex items-center gap-2 border-b border-border px-4 py-3">
                <Search aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="sr-only">{triggerLabel}</span>
                <input ref={inputRef} value={query} placeholder={triggerLabel} role="combobox" aria-expanded aria-controls="command-list" aria-activedescendant={results[highlight] ? `cmd-${results[highlight].id}` : undefined}
                  onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(results.length - 1, h + 1)); }
                    if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(0, h - 1)); }
                    if (e.key === "Enter" && results[highlight]) choose(results[highlight]);
                  }}
                  className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm" />
                <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">ESC</kbd>
              </label>
              <div id="command-list" role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-2">
                {groups.map(([group, groupItems]) => (
                  <div key={group}>
                    <p className="px-2.5 pb-1 pt-2.5 text-xs font-medium uppercase tracking-widest text-muted-foreground">{group}</p>
                    {groupItems.map((item) => {
                      const idx = results.indexOf(item);
                      return (
                        <button key={item.id} id={`cmd-${item.id}`} type="button" role="option" aria-selected={idx === highlight}
                          onMouseEnter={() => setHighlight(idx)} onClick={() => choose(item)}
                          className={cn("flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", idx === highlight ? "bg-muted text-foreground" : "text-muted-foreground")}>
                          {item.icon}<span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {item.shortcut && <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">{item.shortcut}</kbd>}
                          {idx === highlight && <CornerDownLeft aria-hidden className="h-3.5 w-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                ))}
                {results.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">No commands match “{query}”.</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default CommandSearchPalette;

// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, FileText, CornerDownLeft, X } from "lucide-react";
import { cn } from "../../../lib/utils";
export type SearchModalItem = { label: string; group?: string; hint?: string; href?: string };
export type SearchModalProps = { items?: SearchModalItem[]; triggerLabel?: string; onSelect?: (item: SearchModalItem) => void; className?: string };
const defaults: SearchModalItem[] = [
  { label: "Getting started", group: "Guides", hint: "5 min" },
  { label: "Billing and plans", group: "Guides" },
  { label: "API reference", group: "Developers" },
  { label: "Webhooks", group: "Developers" },
  { label: "Team settings", group: "Workspace" },
  { label: "Keyboard shortcuts", group: "Workspace", hint: "?" },
];
/** Command-palette search modal with live filtering, groups, tags and full keyboard control. */
export function SearchModal({ items = defaults, triggerLabel = "Search", onSelect, className }: SearchModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(
    () => items.filter((i) => `${i.label} ${i.group ?? ""}`.toLowerCase().includes(query.toLowerCase())),
    [items, query]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const choose = (item: SearchModalItem) => { onSelect?.(item); setOpen(false); setQuery(""); };
  return (
    <div className={cn("relative inline-block", className)}>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="inline-flex w-64 items-center gap-2.5 rounded-[var(--radius-control)] border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-xs outline-none transition-colors hover:border-border-strong hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
        <Search aria-hidden className="h-4 w-4" />
        <span className="flex-1 text-left">{triggerLabel}</span>
        <kbd aria-hidden className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">⌘K</kbd>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/45 p-4 pt-[12dvh] backdrop-blur-sm"
          onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-[var(--radius-card)] border border-border bg-popover text-popover-foreground shadow-lg motion-safe:animate-[v-search-in_260ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:animate-none">
            <style>{`@keyframes v-search-in{from{opacity:0;transform:translateY(12px) scale(0.98)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" />
              <input ref={inputRef} value={query} placeholder="Type to search…" aria-label="Search"
                role="combobox" aria-expanded={results.length > 0} aria-controls="search-modal-results"
                aria-activedescendant={results[highlight] ? `search-modal-option-${highlight}` : undefined}
                onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, results.length - 1)); }
                  if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, 0)); }
                  if (e.key === "Enter" && results[highlight]) choose(results[highlight]);
                }}
                className="min-w-0 flex-1 bg-transparent py-3.5 text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm" />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close search"
                className="shrink-0 rounded-full p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <ul id="search-modal-results" role="listbox" aria-label="Results" className="max-h-80 overflow-y-auto p-2">
              {results.length === 0 ? (
                <li className="px-3 py-6 text-center text-sm text-muted-foreground">No results for “{query}”</li>
              ) : results.map((item, i) => (
                <li key={`${item.group}-${item.label}`} id={`search-modal-option-${i}`} role="option" aria-selected={i === highlight}>
                  <button type="button" onClick={() => choose(item)} onPointerEnter={() => setHighlight(i)}
                    className={cn("flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                      i === highlight ? "bg-primary-subtle text-foreground" : "text-muted-foreground")}>
                    <FileText aria-hidden className="h-4 w-4 shrink-0 text-primary" />
                    <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                    {item.group ? <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{item.group}</span> : null}
                    {item.hint ? <span className="text-xs text-muted-foreground">{item.hint}</span> : null}
                    {i === highlight ? <CornerDownLeft aria-hidden className="h-3.5 w-3.5 text-muted-foreground" /> : null}
                  </button>
                </li>
              ))}
            </ul>
            <p className="border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
              <kbd className="font-mono">↑↓</kbd> navigate · <kbd className="font-mono">Enter</kbd> select · <kbd className="font-mono">Esc</kbd> close
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default SearchModal;

// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useMemo, useRef, useState } from "react";
import { Search, X, ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type GooeySearchItem = { label: string; hint?: string; href?: string };
export type GooeySearchProps = { items?: GooeySearchItem[]; placeholder?: string; onSelect?: (item: GooeySearchItem) => void; className?: string };
const defaults: GooeySearchItem[] = [
  { label: "Getting started", hint: "Guide" }, { label: "Billing settings", hint: "Account" },
  { label: "API keys", hint: "Developers" }, { label: "Team members", hint: "Workspace" },
  { label: "Keyboard shortcuts", hint: "Help" },
];
/** Morphing gooey search: a blob button stretches into a search field with live results. */
export function GooeySearch({ items = defaults, placeholder = "Search…", onSelect, className }: GooeySearchProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase())), [items, query]);
  const expand = () => { setOpen(true); requestAnimationFrame(() => inputRef.current?.focus()); };
  const collapse = () => { setOpen(false); setQuery(""); };
  return (
    <div className={cn("relative inline-block", className)}>
      <div className={cn("flex w-80 items-center overflow-hidden rounded-full border shadow-md transition-[clip-path,background-color,border-color] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none",
        open ? "border-border bg-card [clip-path:inset(0_round_999px)]" : "border-primary-border bg-primary [clip-path:inset(0_calc(100%-3rem)_0_0_round_999px)]")}>
        <button type="button" onClick={open ? undefined : expand} aria-label={open ? undefined : "Open search"} aria-expanded={open}
          className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
            open ? "text-primary" : "text-primary-foreground")}>
          <Search aria-hidden className="h-5 w-5" />
        </button>
        {open ? (
          <>
            <input ref={inputRef} value={query} placeholder={placeholder} aria-label="Search"
              role="combobox" aria-expanded={results.length > 0} aria-controls="gooey-results" aria-activedescendant={results[highlight] ? `gooey-option-${highlight}` : undefined}
              onChange={(e) => { setQuery(e.target.value); setHighlight(0); }}
              onKeyDown={(e) => {
                if (e.key === "Escape") collapse();
                if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, results.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, 0)); }
                if (e.key === "Enter" && results[highlight]) onSelect?.(results[highlight]);
              }}
              className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm" />
            <button type="button" onClick={collapse} aria-label="Close search"
              className="mr-2 shrink-0 rounded-full p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <X aria-hidden className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>
      {open ? (
        <ul id="gooey-results" role="listbox" aria-label="Search results"
          className="absolute left-0 top-full z-40 mt-2 w-80 overflow-hidden rounded-[var(--radius-card)] border border-border bg-popover p-1.5 text-popover-foreground shadow-lg motion-safe:animate-[v-gooey-in_300ms_cubic-bezier(0.34,1.4,0.64,1)]">
          <style>{`@keyframes v-gooey-in{from{opacity:0;transform:translateY(-6px) scale(0.96)}to{opacity:1;transform:translateY(0) scale(1)}}`}</style>
          {results.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted-foreground">No results for “{query}”</li>
          ) : results.map((item, i) => (
            <li key={item.label} id={`gooey-option-${i}`} role="option" aria-selected={i === highlight}>
              <button type="button" onClick={() => onSelect?.(item)} onPointerEnter={() => setHighlight(i)}
                className={cn("flex w-full items-center gap-2 rounded-[var(--radius-control)] px-3 py-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  i === highlight ? "bg-primary-subtle text-foreground" : "text-muted-foreground")}>
                <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
                {item.hint ? <span className="text-xs text-muted-foreground">{item.hint}</span> : null}
                <ArrowRight aria-hidden className={cn("h-3.5 w-3.5 transition-opacity", i === highlight ? "opacity-100" : "opacity-0")} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
export default GooeySearch;

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Globe, Search, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CountryOption = { code: string; name: string };
export type CountrySelectDialogProps = { countries: CountryOption[]; value?: CountryOption | null; onSelect?: (c: CountryOption) => void; label?: string; className?: string };

export function CountrySelectDialog({ countries, value, onSelect, label = "Country", className }: CountrySelectDialogProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internal, setInternal] = useState<CountryOption | null>(null);
  const selected = value ?? internal;
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => countries.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()) || c.code.toLowerCase() === query.trim().toLowerCase()), [countries, query]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open ]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);
  const choose = (c: CountryOption) => { setInternal(c); onSelect?.(c); setOpen(false); setQuery(""); };
  return (
    <div className={cn("relative", className)}>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors motion-reduce:transition-none hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Globe aria-hidden className="h-4 w-4 text-muted-foreground" />
        {selected ? `${selected.name} (${selected.code})` : `Select ${label.toLowerCase()}`}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 p-4 pt-[12dvh]" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label={`Select ${label.toLowerCase()}`} onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[var(--radius-card)] border border-border bg-popover p-5 text-popover-foreground" style={{ boxShadow: "var(--shadow-xl)" }}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold">Select {label.toLowerCase()}</h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close dialog" className="rounded-full p-1.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden className="h-4 w-4" /></button>
            </div>
            <label className="mt-4 flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-background px-3 py-2">
              <Search aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">Search countries</span>
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or code" className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm" />
            </label>
            <ul className="mt-3 max-h-72 overflow-y-auto" role="listbox" aria-label="Countries">
              {results.map((c) => (
                <li key={c.code}>
                  <button type="button" role="option" aria-selected={selected?.code === c.code} onClick={() => choose(c)}
                    className="flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-left text-sm transition-colors motion-reduce:transition-none hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span aria-hidden className="flex h-7 w-9 items-center justify-center rounded bg-muted text-xs font-semibold">{c.code}</span>
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    {selected?.code === c.code && <Check aria-hidden className="h-4 w-4 text-primary" />}
                  </button>
                </li>
              ))}
              {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">No countries match “{query}”.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
export default CountrySelectDialog;

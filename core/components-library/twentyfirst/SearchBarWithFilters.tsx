// Clean-room pattern (21st.dev categories: Search Bars, Tags). Original implementation.
import { useId, useState, type FormEvent } from "react";
import { Search, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SearchBarWithFiltersProps = {
  label?: string;
  placeholder?: string;
  filters?: string[];
  onSearch?: (query: string, activeFilters: string[]) => void;
  className?: string;
};

export function SearchBarWithFilters({ label = "Search", placeholder = "Search…", filters = [], onSearch, className }: SearchBarWithFiltersProps) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string[]>([]);
  const toggle = (filter: string) => {
    const next = active.includes(filter) ? active.filter((f) => f !== filter) : [...active, filter];
    setActive(next);
    onSearch?.(query.trim(), next);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch?.(query.trim(), active);
  };
  return (
    <div className={className}>
      <form role="search" onSubmit={submit} className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={inputId} className="sr-only">{label}</label>
          <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input id={inputId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={placeholder}
            className="w-full rounded-lg border border-input bg-card py-3 pr-10 pl-10 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm" />
          {query ? (
            <button type="button" aria-label="Clear search" onClick={() => { setQuery(""); onSearch?.("", active); }}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              <X aria-hidden className="size-4" />
            </button>
          ) : null}
        </div>
        <button type="submit" className="shrink-0 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Search</button>
      </form>
      {filters.length ? (
        <ul aria-label="Filters" className="mt-3 flex flex-wrap gap-2">
          {filters.map((filter) => {
            const selected = active.includes(filter);
            return (
              <li key={filter}>
                <button type="button" aria-pressed={selected} onClick={() => toggle(filter)}
                  className={cn("rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground")}>
                  {filter}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
export default SearchBarWithFilters;

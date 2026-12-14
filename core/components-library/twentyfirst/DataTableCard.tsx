// Clean-room pattern (21st.dev categories: Tables, Dashboards). Original implementation.
import { useId, useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { cn } from "../../../lib/utils";

export type DataTableColumn<Row> = { key: string; heading: string; render: (row: Row) => ReactNode; sortValue?: (row: Row) => string | number };
export type DataTableCardProps<Row> = {
  title: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  searchText?: (row: Row) => string;
  emptyMessage?: string;
  className?: string;
};

export function DataTableCard<Row>({ title, columns, rows, rowKey, searchText, emptyMessage = "No rows match.", className }: DataTableCardProps<Row>) {
  const headingId = useId();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: string; direction: 1 | -1 } | null>(null);
  const visible = useMemo(() => {
    const filtered = searchText && query.trim()
      ? rows.filter((row) => searchText(row).toLowerCase().includes(query.trim().toLowerCase()))
      : rows;
    if (!sort) return filtered;
    const column = columns.find((c) => c.key === sort.key);
    if (!column?.sortValue) return filtered;
    return [...filtered].sort((a, b) => {
      const av = column.sortValue!(a);
      const bv = column.sortValue!(b);
      return (av < bv ? -1 : av > bv ? 1 : 0) * sort.direction;
    });
  }, [rows, query, sort, columns, searchText]);
  return (
    <section aria-labelledby={headingId} className={cn("rounded-xl border border-border bg-card shadow-xs", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 pb-4">
        <h2 id={headingId} className="text-base font-medium text-foreground">{title}</h2>
        {searchText ? (
          <div className="relative">
            <label htmlFor={searchId} className="sr-only">Search {title}</label>
            <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input id={searchId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search"
              className="rounded-lg border border-input bg-card py-2 pr-3 pl-9 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm" />
          </div>
        ) : null}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-140 border-collapse text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-y border-border bg-surface">
              {columns.map((column) => {
                const active = sort?.key === column.key;
                return (
                  <th key={column.key} scope="col" aria-sort={active ? (sort.direction === 1 ? "ascending" : "descending") : undefined} className="p-4 font-medium text-muted-foreground">
                    {column.sortValue ? (
                      <button type="button" onClick={() => setSort(active && sort.direction === 1 ? { key: column.key, direction: -1 } : { key: column.key, direction: 1 })}
                        className="inline-flex items-center gap-1 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                        {column.heading}
                        {active ? (sort.direction === 1 ? <ArrowUp aria-hidden className="size-3.5" /> : <ArrowDown aria-hidden className="size-3.5" />) : null}
                      </button>
                    ) : column.heading}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={rowKey(row)} className="border-b border-border last:border-b-0">
                {columns.map((column) => (
                  <td key={column.key} className="p-4 text-foreground">{column.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {visible.length === 0 ? <p className="p-5 text-sm text-muted-foreground">{emptyMessage}</p> : null}
      </div>
    </section>
  );
}
export default DataTableCard;

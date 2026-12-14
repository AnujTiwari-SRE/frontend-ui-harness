// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { Check, Minus, X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type ComparisonValue = boolean | string;
export type ComparisonRow = { label: string; values: ComparisonValue[]; note?: string };
export type ComparisonTableProps = { heading: string; subcopy?: string; columns: string[]; rows: ComparisonRow[]; highlightColumn?: number; caption?: string; headingId?: string; assumed?: boolean; className?: string };

function Cell({ value }: { value: ComparisonValue }) {
  if (value === true) return <span className="inline-flex items-center gap-1 font-medium"><Check size={16} aria-hidden="true" className="text-success" /><span className="sr-only">Included</span></span>;
  if (value === false) return <span className="inline-flex items-center gap-1 text-muted-foreground"><X size={16} aria-hidden="true" /><span className="sr-only">Not included</span></span>;
  if (value === "—" || value === "-") return <span className="inline-flex items-center text-muted-foreground"><Minus size={16} aria-hidden="true" /><span className="sr-only">Not applicable</span></span>;
  return <span>{value}</span>;
}

/** Generic comparison table (plans, options, specs). Real <table> semantics; scrolls horizontally at 390px with a visible hint region. */
export function ComparisonTable({ heading, subcopy, columns, rows, highlightColumn, caption, headingId, assumed = false, className }: ComparisonTableProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "comparison" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="mt-10 overflow-x-auto rounded-[var(--radius-card)] border border-border" tabIndex={0} role="region" aria-label={`${heading} table, scrollable`}>
          <table className="w-full min-w-[36rem] border-collapse bg-card text-left text-sm">
            {caption ? <caption className="px-5 pt-4 text-left text-sm text-muted-foreground">{caption}</caption> : null}
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-5 py-4 font-semibold"><span className="sr-only">Feature</span></th>
                {columns.map((c, i) => <th key={c} scope="col" className={cn("px-5 py-4 font-semibold", i === highlightColumn && "bg-primary-subtle")}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border last:border-b-0">
                  <th scope="row" className="px-5 py-4 font-medium">{row.label}{row.note ? <span className="block pt-0.5 text-xs font-normal text-muted-foreground">{row.note}</span> : null}</th>
                  {columns.map((c, i) => <td key={c} className={cn("px-5 py-4", i === highlightColumn && "bg-primary-subtle")}><Cell value={row.values[i] ?? "—"} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
export default ComparisonTable;

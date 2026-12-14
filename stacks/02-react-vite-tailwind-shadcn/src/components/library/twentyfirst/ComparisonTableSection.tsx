// Clean-room pattern (21st.dev category: Comparisons). Original implementation.
import { useId, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ComparisonTableSectionProps = {
  heading: ReactNode;
  oursLabel: string;
  theirsLabel: string;
  rows: { label: string; ours: boolean | string; theirs: boolean | string }[];
  className?: string;
};

function Cell({ value }: { value: boolean | string }) {
  if (value === true) return (<><Check aria-hidden className="size-4 text-success" /><span className="sr-only">Yes</span></>);
  if (value === false) return (<><X aria-hidden className="size-4 text-muted-foreground" /><span className="sr-only">No</span></>);
  return <>{value}</>;
}

export function ComparisonTableSection({ heading, oursLabel, theirsLabel, rows, className }: ComparisonTableSectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-4xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <div className="mt-12 overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full min-w-120 border-collapse text-left text-sm">
            <caption className="sr-only">{oursLabel} compared with {theirsLabel}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-4 font-medium text-muted-foreground">Capability</th>
                <th scope="col" className="bg-primary-subtle p-4 font-medium text-primary">{oursLabel}</th>
                <th scope="col" className="p-4 font-medium text-muted-foreground">{theirsLabel}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-border">
                  <th scope="row" className="p-4 font-normal text-foreground">{row.label}</th>
                  <td className="bg-primary-subtle p-4 text-foreground"><Cell value={row.ours} /></td>
                  <td className="p-4 text-muted-foreground"><Cell value={row.theirs} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
export default ComparisonTableSection;

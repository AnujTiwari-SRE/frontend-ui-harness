// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type ImageMetadataPreviewProps = {
  heading: string;
  description?: string;
  columns: string[];
  rows: string[][];
  caption?: string;
  className?: string;
};
/** Image metadata table with dimensions and format. */
export function ImageMetadataPreview({ heading, description, columns, rows, caption, className }: ImageMetadataPreviewProps) {
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">{caption ?? heading}</caption>
        <thead><tr className="border-b border-border bg-muted">{columns.map((c) => <th key={c} scope="col" className="px-4 py-3 font-medium text-foreground">{c}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => (<tr key={i} className="border-b border-border last:border-0">
          {row.map((cell, j) => j === 0
            ? <th key={j} scope="row" className="px-4 py-3 font-medium text-foreground">{cell}</th>
            : <td key={j} className="px-4 py-3 tabular-nums text-muted-foreground">{cell}</td>)}
        </tr>))}</tbody>
      </table></div>
    </div></section>);
}
export default ImageMetadataPreview;

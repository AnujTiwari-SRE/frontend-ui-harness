// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type NewsletterBlockField = { label: string; type?: string; placeholder?: string; required?: boolean; wide?: boolean; multiline?: boolean; autoComplete?: string };
export type NewsletterBlockProps = {
  heading: string;
  description?: string;
  fields: NewsletterBlockField[];
  submitLabel?: string;
  onSubmit?: () => void;
  variant?: "inline" | "card" | "banner";
  className?: string;
};
/** Newsletter signup with frequency and privacy note. */
export function NewsletterBlock({ heading, description, fields, submitLabel = "Subscribe", onSubmit, variant, className }: NewsletterBlockProps) {
  const [sent, setSent] = useState(false); const base = useId();
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    {sent ? <p role="status" className="mt-6 rounded-xl border border-success-border bg-success-subtle p-4 text-foreground">Received. We will reply using the details you gave.</p> : (
    <form className="mt-8 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setSent(true); onSubmit?.(); }}>
      {fields.map((f, i) => (<div key={f.label} className={f.wide ? "sm:col-span-2" : ""}>
        <label htmlFor={`${base}-${i}`} className="text-sm font-medium text-foreground">{f.label}</label>
        {f.multiline ? <textarea id={`${base}-${i}`} required={f.required} rows={4} placeholder={f.placeholder} className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        : <input id={`${base}-${i}`} type={f.type ?? "text"} required={f.required} placeholder={f.placeholder} autoComplete={f.autoComplete} className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />}
      </div>))}
      <div className="sm:col-span-2"><button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{submitLabel}</button></div>
    </form>)}
    </div></section>);
}
export default NewsletterBlock;

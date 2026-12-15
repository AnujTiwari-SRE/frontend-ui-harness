// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type SplitToEditProps = {
  heading: string;
  description?: string;
  label: string;
  initial: string;
  onSave?: (value: string) => void;
  className?: string;
};
/** Value that splits into editable fields in place. */
export function SplitToEdit({ heading, description, label, initial, onSave, className }: SplitToEditProps) {
  const [value, setValue] = useState(initial); const [editing, setEditing] = useState(false); const id = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    {editing ? <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); setEditing(false); onSave?.(value); }}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input id={id} autoFocus value={value} onChange={(e) => setValue(e.target.value)} className="min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring max-w-sm" />
      <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Save</button>
      <button type="button" onClick={() => { setValue(initial); setEditing(false); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Cancel</button>
    </form> : <div className="mt-4 flex flex-wrap items-center gap-3">
      <p className="text-lg font-medium text-foreground">{value}</p>
      <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${label}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Edit location</button>
    </div>}
  </div>);
}
export default SplitToEdit;

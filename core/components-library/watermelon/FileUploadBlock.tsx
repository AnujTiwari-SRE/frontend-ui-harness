// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type FileUploadBlockProps = {
  heading: string;
  description?: string;
  accept?: string;
  onFiles?: (names: string[]) => void;
  variant?: "dropzone" | "button" | "list";
  className?: string;
};
/** File upload block listing chosen files before submit. */
export function FileUploadBlock({ heading, description, accept, onFiles, variant, className }: FileUploadBlockProps) {
  const [names, setNames] = useState<string[]>([]); const id = useId();
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <label htmlFor={id} className="mt-8 flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center transition-colors hover:bg-accent">
      <span className="font-medium text-foreground">Choose files</span>
      <span className="text-sm text-muted-foreground">{description ?? "Files stay on this device until you submit."}</span>
    </label>
    <input id={id} type="file" multiple accept={accept} className="sr-only"
      onChange={(e) => { const list = Array.from(e.target.files ?? []).map((f) => f.name); setNames(list); onFiles?.(list); }} />
    {names.length ? <ul aria-live="polite" className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
      {names.map((name) => <li key={name} className="flex min-h-11 items-center px-4 py-2 text-sm text-foreground">{name}</li>)}
    </ul> : <p className="mt-3 text-sm text-muted-foreground">No files chosen yet.</p>}
    </div></section>);
}
export default FileUploadBlock;

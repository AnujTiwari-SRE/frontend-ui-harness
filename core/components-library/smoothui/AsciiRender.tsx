// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type AsciiRenderProps = {
  heading: string;
  description?: string;
  code: string;
  language?: string;
  filename?: string;
  className?: string;
};
/** Monospace ASCII art panel with copy control. */
export function AsciiRender({ heading, description, code, language = "text", filename, className }: AsciiRenderProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); } catch { setCopied(false); } };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 overflow-hidden rounded-xl border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-muted px-4 py-2">
        <p className="min-w-0 truncate font-mono text-xs text-muted-foreground">{filename ?? language}</p>
        <button type="button" onClick={copy} className="min-h-11 rounded-md px-3 text-sm font-medium text-foreground transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copied ? "Copied" : "Copy"}</button>
      </div>
      <pre className="overflow-x-auto bg-surface p-4 font-mono text-sm leading-relaxed text-foreground" aria-label={`${language} code`}><code>{code}</code></pre>
    </div>
  </div>);
}
export default AsciiRender;

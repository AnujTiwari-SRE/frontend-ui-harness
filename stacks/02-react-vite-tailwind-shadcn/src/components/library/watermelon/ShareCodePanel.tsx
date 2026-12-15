// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type ShareCodePanelProps = {
  heading: string;
  description?: string;
  value: string;
  label?: string;
  className?: string;
};
/** Share-code panel with copyable code text. QR rendering needs a caller-supplied image or library, so no fake code is drawn. */
export function ShareCodePanel({ heading, description, value, label = "Join code", className }: ShareCodePanelProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); } catch { setCopied(false); } };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <code className="min-w-0 flex-1 break-all rounded-lg border border-border bg-muted px-3 py-3 font-mono text-sm text-foreground">{value}</code>
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{copied ? "Copied" : "Copy code"}</button>
    </div>
    <p aria-live="polite" className="mt-2 text-sm text-muted-foreground">{copied ? `${label} copied to clipboard` : label}</p>
  </div>);
}
export default ShareCodePanel;

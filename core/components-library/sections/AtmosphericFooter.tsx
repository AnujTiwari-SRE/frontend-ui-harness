import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
import type { FooterColumn, FooterLink } from "./GiantWordmarkFooter";

export type AtmosphericFooterProps = {
  brand: ReactNode;
  tagline?: string;
  columns?: FooterColumn[];
  legalLinks?: FooterLink[];
  copyright?: string;
  /** "glow" = primary-tinted wash; "dots" = token dot grid; "both" layers them. */
  atmosphere?: "glow" | "dots" | "both";
  assumed?: boolean;
  className?: string;
};

/**
 * Atmospheric/illustrative footer: a token-built backdrop (primary glow
 * wash and/or dot grid — no image asset, no raw colour) behind ordinary
 * footer columns. The atmosphere is decorative and aria-hidden; content
 * contrast must hold on --background alone if tokens change.
 */
export function AtmosphericFooter({ brand, tagline, columns = [], legalLinks = [], copyright, atmosphere = "both", assumed = false, className }: AtmosphericFooterProps) {
  const linkCls = "rounded-sm text-sm text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <footer data-assumed={assumed ? "footer-content" : undefined} className={cn("relative overflow-hidden border-t border-border bg-background text-foreground", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {atmosphere !== "dots" ? <div className="absolute inset-x-0 bottom-0 h-2/3" style={{ background: "radial-gradient(60% 100% at 50% 100%, var(--glow), transparent 70%)" }} /> : null}
        {atmosphere !== "glow" ? <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(var(--border-strong) 1px, transparent 1px)", backgroundSize: "22px 22px", maskImage: "linear-gradient(to top, var(--foreground), transparent 75%)" }} /> : null}
      </div>
      <div className="relative mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-16">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-sm space-y-3">
            <div className="text-xl font-semibold tracking-tight">{brand}</div>
            {tagline ? <p className="text-sm leading-6 text-muted-foreground">{tagline}</p> : null}
            {assumed ? <span data-assumed-badge className="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium">Sample content — replace before launch</span> : null}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h2 className="pb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{col.heading}</h2>
                <ul className="space-y-2">{col.links.map((l) => <li key={l.href + l.label}><a className={linkCls} href={l.href}>{l.label}</a></li>)}</ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          {copyright ? <p className="text-xs text-muted-foreground">{copyright}</p> : <span />}
          {legalLinks.length ? <nav aria-label="Legal"><ul className="flex flex-wrap gap-4">{legalLinks.map((l) => <li key={l.href}><a className={cn(linkCls, "text-xs")} href={l.href}>{l.label}</a></li>)}</ul></nav> : null}
        </div>
      </div>
    </footer>
  );
}
export default AtmosphericFooter;

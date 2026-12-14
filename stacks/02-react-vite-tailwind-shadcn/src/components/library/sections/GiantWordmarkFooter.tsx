import type { ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FooterLink = { label: string; href: string };
export type FooterColumn = { heading: string; links: FooterLink[] };

export type GiantWordmarkFooterProps = {
  /** Brand name rendered as the oversized wordmark. Real brand only. */
  wordmark: string;
  tagline?: string;
  columns?: FooterColumn[];
  legalLinks?: FooterLink[];
  copyright?: string;
  socials?: { label: string; href: string; icon?: ReactNode }[];
  showBackToTop?: boolean;
  assumed?: boolean;
  className?: string;
};

const linkCls = "inline-flex min-h-9 items-center text-sm text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";

/**
 * Typographic footer: the brand name itself is the closing statement,
 * set at display scale and clipped by the footer edge. Use when the
 * name is short and recognisable; long names belong in LegalGridFooter.
 */
export function GiantWordmarkFooter({ wordmark, tagline, columns = [], legalLinks = [], copyright, socials = [], showBackToTop = true, assumed = false, className }: GiantWordmarkFooterProps) {
  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <footer data-assumed={assumed ? "footer-content" : undefined} className={cn("overflow-hidden border-t border-border bg-surface text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] pt-16">
        <div className="flex flex-wrap items-start justify-between gap-8 pb-12">
          <div className="max-w-sm space-y-3">
            {tagline ? <p className="text-base text-muted-foreground">{tagline}</p> : null}
            {assumed ? <span data-assumed-badge className="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium text-foreground">Sample content — replace before launch</span> : null}
            {socials.length ? (
              <ul className="flex flex-wrap gap-2" aria-label="Social links">
                {socials.map((s) => (
                  <li key={s.href}><a href={s.href} aria-label={s.label} className={cn(linkCls, "inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5")}>{s.icon}{s.label}</a></li>
                ))}
              </ul>
            ) : null}
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.heading} aria-label={col.heading}>
                <h2 className="pb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{col.heading}</h2>
                <ul className="space-y-2">{col.links.map((l) => <li key={l.href + l.label}><a className={linkCls} href={l.href}>{l.label}</a></li>)}</ul>
              </nav>
            ))}
          </div>
          {showBackToTop ? (
            <button type="button" onClick={toTop} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowUp size={16} aria-hidden="true" /> Back to top
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-6">
          {copyright ? <p className="text-xs text-muted-foreground">{copyright}</p> : <span />}
          {legalLinks.length ? (
            <nav aria-label="Legal"><ul className="flex flex-wrap gap-4">{legalLinks.map((l) => <li key={l.href}><a className={cn(linkCls, "text-xs")} href={l.href}>{l.label}</a></li>)}</ul></nav>
          ) : null}
        </div>
      </div>
      <p aria-hidden="true" className="select-none whitespace-nowrap text-center font-[family-name:var(--font-display)] font-bold leading-[0.78] tracking-tight text-primary" style={{ fontSize: "clamp(4rem, 17vw, 15rem)", transform: "translateY(0.14em)" }}>{wordmark}</p>
    </footer>
  );
}
export default GiantWordmarkFooter;

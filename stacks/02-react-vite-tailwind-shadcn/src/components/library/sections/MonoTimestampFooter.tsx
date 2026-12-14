import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
import type { FooterLink } from "./GiantWordmarkFooter";

export type MonoTimestampFooterProps = {
  brand: string;
  /** IANA timezone for the live clock, e.g. "Asia/Kolkata". Defaults to visitor locale. */
  timeZone?: string;
  locationLabel?: string;
  links?: FooterLink[];
  legalLinks?: FooterLink[];
  copyright?: string;
  /** e.g. build/version string shown in mono. Supplied fact only. */
  meta?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Mono/timestamp footer: one hairline bar of mono metadata — brand,
 * place, live local time, version. Devtool/portfolio register. The
 * clock is aria-hidden (ticking text must not chatter to screen
 * readers); a static sr-only line carries the same information.
 */
export function MonoTimestampFooter({ brand, timeZone, locationLabel, links = [], legalLinks = [], copyright, meta, assumed = false, className }: MonoTimestampFooterProps) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const time = now ? new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone }).format(now) : "--:--:--";
  const linkCls = "rounded-sm text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <footer data-assumed={assumed ? "footer-content" : undefined} className={cn("border-t border-border bg-background font-[family-name:var(--font-mono)] text-xs text-foreground", className)}>
      <div className="mx-auto flex w-full max-w-[var(--container-content)] flex-wrap items-center gap-x-6 gap-y-3 px-[var(--container-gutter)] py-5">
        <span className="font-semibold uppercase tracking-widest">{brand}</span>
        {locationLabel ? <span className="text-muted-foreground">{locationLabel}</span> : null}
        <span aria-hidden="true" className="tabular-nums text-muted-foreground">{time}{timeZone ? ` ${timeZone}` : ""}</span>
        <span className="sr-only">{locationLabel ? `Local time in ${locationLabel}` : "Local time"} shown in the footer.</span>
        {meta ? <span className="text-muted-foreground">{meta}</span> : null}
        {assumed ? <span data-assumed-badge className="rounded-full border border-warning-border bg-warning-subtle px-2 py-0.5 font-[family-name:var(--font-sans)] font-medium">Sample content</span> : null}
        <span className="flex-1" />
        {links.length ? <nav aria-label="Footer"><ul className="flex flex-wrap gap-4">{links.map((l) => <li key={l.href}><a className={linkCls} href={l.href}>{l.label}</a></li>)}</ul></nav> : null}
        {legalLinks.length ? <nav aria-label="Legal"><ul className="flex flex-wrap gap-4">{legalLinks.map((l) => <li key={l.href}><a className={linkCls} href={l.href}>{l.label}</a></li>)}</ul></nav> : null}
        {copyright ? <span className="text-muted-foreground">{copyright}</span> : null}
      </div>
    </footer>
  );
}
export default MonoTimestampFooter;

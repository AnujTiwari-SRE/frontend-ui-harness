import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import type { FooterLink } from "./GiantWordmarkFooter";

export type FooterCard = { title: string; description?: string; href: string; icon?: ReactNode };

export type CardGridFooterProps = {
  heading?: string;
  cards: FooterCard[];
  legalLinks?: FooterLink[];
  copyright?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Card-grid footer: the last navigation is a set of tappable destination
 * cards (docs, community, status, support) instead of text columns.
 * Good when there are 3–6 destinations that deserve weight; poor when
 * the sitemap is deep (use LegalGridFooter).
 */
export function CardGridFooter({ heading, cards, legalLinks = [], copyright, assumed = false, className }: CardGridFooterProps) {
  return (
    <footer data-assumed={assumed ? "footer-content" : undefined} className={cn("border-t border-border bg-surface text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
        {heading ? <h2 className="pb-6 text-lg font-semibold tracking-tight">{heading}</h2> : null}
        {assumed ? <span data-assumed-badge className="mb-6 inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium">Sample content — replace before launch</span> : null}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <li key={card.href + card.title}>
              <a href={card.href} className="group flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-sm transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="flex items-start justify-between gap-3">
                  {card.icon ? <span className="text-primary" aria-hidden="true">{card.icon}</span> : <span />}
                  <ArrowUpRight size={16} aria-hidden="true" className="text-muted-foreground transition-transform duration-[var(--duration-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0" />
                </span>
                <span className="text-sm font-semibold">{card.title}</span>
                {card.description ? <span className="text-sm leading-6 text-muted-foreground">{card.description}</span> : null}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          {copyright ? <p className="text-xs text-muted-foreground">{copyright}</p> : <span />}
          {legalLinks.length ? <nav aria-label="Legal"><ul className="flex flex-wrap gap-4">{legalLinks.map((l) => <li key={l.href}><a className="rounded-sm text-xs text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={l.href}>{l.label}</a></li>)}</ul></nav> : null}
        </div>
      </div>
    </footer>
  );
}
export default CardGridFooter;

// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type FooterBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type FooterBlockProps = {
  heading: string;
  description?: string;
  items: FooterBlockItem[];
  note?: string;
  variant?: "columns" | "minimal" | "wordmark";
  className?: string;
};
/** Multi-column footer with grouped links and legal note. */
export function FooterBlock({ heading, description, items, note, variant, className }: FooterBlockProps) {
  return (<footer className={cn("border-t border-border bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-6xl">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h2>
      {description ? <p className="mt-2 max-w-xl text-muted-foreground">{description}</p> : null}
      <nav aria-label={heading} className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((col) => (<div key={col.label}><h3 className="font-medium text-foreground">{col.label}</h3>
          <ul className="mt-3 space-y-1">{(col.detail ?? "").split(",").map((link) => link.trim()).filter(Boolean).map((link) => (
            <li key={link}><a href="#" className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{link}</a></li>))}</ul>
        </div>))}
      </nav>
      {note ? <p className="mt-10 border-t border-border pt-6 text-sm text-muted-foreground">{note}</p> : null}
    </div></footer>);
}
export default FooterBlock;

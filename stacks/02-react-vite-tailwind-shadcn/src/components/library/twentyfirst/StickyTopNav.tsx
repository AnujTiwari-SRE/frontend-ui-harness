// Clean-room pattern (21st.dev category: Navigation Menus). Original implementation.
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type StickyTopNavProps = {
  brand: ReactNode;
  links: { label: string; href: string; current?: boolean }[];
  action?: { label: string; href: string };
  className?: string;
};

export function StickyTopNav({ brand, links, action, className }: StickyTopNavProps) {
  const [open, setOpen] = useState(false);
  return (
    <header className={cn("sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur", className)}>
      <nav aria-label="Primary" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="/" className="shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{brand}</a>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} aria-current={link.current ? "page" : undefined}
                className={cn("rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", link.current ? "font-medium text-foreground" : "text-muted-foreground")}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          {action ? (
            <a href={action.href} className="hidden rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex">{action.label}</a>
          ) : null}
          <button type="button" aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}
            className="rounded-md p-2 text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:hidden">
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </nav>
      {open ? (
        <ul className="flex flex-col gap-1 border-t border-border px-4 py-3 md:hidden">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} aria-current={link.current ? "page" : undefined} onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{link.label}</a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
export default StickyTopNav;

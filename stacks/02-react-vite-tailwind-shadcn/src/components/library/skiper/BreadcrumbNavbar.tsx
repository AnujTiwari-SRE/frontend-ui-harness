import { useEffect, useState, type ReactNode } from "react";
import { ChevronRight, Search } from "lucide-react";
import { cn } from "../../../lib/utils";

export type Crumb = { label: string; href: string };
export type BreadcrumbNavbarProps = { brand?: ReactNode; crumbs: Crumb[]; onSearch?: () => void; action?: ReactNode; className?: string };

export function BreadcrumbNavbar({ brand = "Console", crumbs, onSearch, action, className }: BreadcrumbNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={cn("sticky top-0 z-40 border-b bg-background/85 backdrop-blur-[var(--surface-blur)] transition-[border-color] duration-300", scrolled ? "border-border" : "border-transparent", className)}
      style={scrolled ? { boxShadow: "var(--shadow-sm)" } : undefined}>
      <div className={cn("mx-auto flex max-w-6xl items-center gap-3 px-4 transition-[height] duration-300 motion-reduce:transition-none sm:px-6", scrolled ? "h-12" : "h-16")}>
        <span className="font-semibold text-foreground">{brand}</span>
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1 text-sm">
            {crumbs.map((crumb, i) => (
              <li key={crumb.label} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
                {i === crumbs.length - 1
                  ? <span aria-current="page" className="min-w-0 truncate font-medium text-foreground">{crumb.label}</span>
                  : <a href={crumb.href} className="min-w-0 truncate text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{crumb.label}</a>}
              </li>
            ))}
          </ol>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {onSearch && (
            <button type="button" onClick={onSearch} className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Search aria-hidden className="h-3.5 w-3.5" />Search<kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
            </button>
          )}
          {action}
        </div>
      </div>
    </header>
  );
}
export default BreadcrumbNavbar;

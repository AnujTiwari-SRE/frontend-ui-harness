// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type NavLink = { label: string; href: string };
export type SpotlightNavbarProps = { brand?: ReactNode; links?: NavLink[]; cta?: NavLink; className?: string };
const defaults: NavLink[] = [
  { label: "Product", href: "/product" }, { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" }, { label: "Blog", href: "/blog" },
];
/** Navbar lit by a spotlight that glides across the bar following the pointer. */
export function SpotlightNavbar({ brand = "Brand", links = defaults, cta, className }: SpotlightNavbarProps) {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState({ x: -200, y: 0 });
  const [active, setActive] = useState(0);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  return (
    <header ref={ref} onPointerMove={move} onPointerLeave={() => setPos({ x: -200, y: 0 })}
      className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground text-background shadow-md", className)}>
      <div aria-hidden className="pointer-events-none absolute -z-0 h-40 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl transition-opacity duration-300"
        style={{ left: pos.x, top: pos.y, opacity: pos.x < 0 ? 0 : 0.5, background: "radial-gradient(ellipse, var(--primary) 0%, transparent 70%)" }} />
      <nav aria-label="Primary" className="relative flex items-center gap-6 px-5 py-3.5">
        <a href="/" className="text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">{brand}</a>
        <ul className="ml-auto hidden items-center gap-1 sm:flex">
          {links.map((link, i) => (
            <li key={link.label}>
              <a href={link.href} onClick={() => setActive(i)} aria-current={active === i ? "page" : undefined}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
                  active === i ? "bg-background/15 text-background" : "text-background/70 hover:bg-background/10 hover:text-background")}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        {cta ? (
          <a href={cta.href} className="ml-auto rounded-full bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring sm:ml-0 motion-reduce:transition-none">
            {cta.label}
          </a>
        ) : null}
      </nav>
    </header>
  );
}
export default SpotlightNavbar;

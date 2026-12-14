// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type FooterColumn = { title: string; links: { label: string; href: string }[] };
export type AnimatedFooterProps = { brand?: ReactNode; tagline?: string; columns?: FooterColumn[]; asciiArt?: string; className?: string };
const defaults: FooterColumn[] = [
  { title: "Product", links: [{ label: "Features", href: "/features" }, { label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }] },
  { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Blog", href: "/blog" }, { label: "Careers", href: "/careers" }] },
  { title: "Support", links: [{ label: "Docs", href: "/docs" }, { label: "Community", href: "/community" }, { label: "Contact", href: "/contact" }] },
];
/** Reveal-on-scroll footer with cursor-lit ASCII art band and parallax columns. */
export function AnimatedFooter({ brand = "Brand", tagline = "Built for teams who ship.", columns = defaults, asciiArt, className }: AnimatedFooterProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [glow, setGlow] = useState({ x: -300, y: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVisible(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setGlow({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const art = asciiArt ?? "·  *  ·  +  ·  *  ·  +  ·  *  ·  +  ·  *  ·  +  ·  *  ·";
  return (
    <footer ref={ref} onPointerMove={move} onPointerLeave={() => setGlow({ x: -300, y: 0 })}
      className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground text-background shadow-md", className)}>
      <div aria-hidden className="pointer-events-none absolute -z-0 h-56 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500"
        style={{ left: glow.x, top: glow.y, opacity: glow.x < 0 ? 0 : 0.35, background: "radial-gradient(ellipse, var(--primary) 0%, transparent 70%)" }} />
      <div className="relative grid gap-8 p-6 sm:grid-cols-2 lg:grid-cols-5">
        <div className={cn("transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none lg:col-span-2",
          visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>
          <p className="text-lg font-semibold">{brand}</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-background/70">{tagline}</p>
        </div>
        {columns.map((col, i) => (
          <nav key={col.title} aria-label={col.title}
            className={cn("transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none",
              visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0")}
            style={{ transitionDelay: `${(i + 1) * 110}ms` }}>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-background/60">{col.title}</h3>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-background/85 outline-none transition-colors hover:text-background focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div aria-hidden className="relative overflow-hidden border-t border-background/15 px-6 py-3">
        <pre className={cn("whitespace-nowrap font-mono text-xs tracking-[0.3em] text-background/40 transition-[opacity,transform] duration-1000 ease-out motion-reduce:transition-none",
          visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0")}>{art}</pre>
      </div>
    </footer>
  );
}
export default AnimatedFooter;

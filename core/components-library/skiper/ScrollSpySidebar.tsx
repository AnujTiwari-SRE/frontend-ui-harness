import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type SpySection = { id: string; title: string; content: ReactNode };
export type ScrollSpySidebarProps = { sections: SpySection[]; className?: string };

export function ScrollSpySidebar({ sections, className }: ScrollSpySidebarProps) {
  const [active, setActive] = useState(sections[0]?.id);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const reduce = useReducedMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id); },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    Object.values(refs.current).forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [sections]);
  return (
    <div className={cn("grid gap-8 md:grid-cols-[14rem_1fr]", className)}>
      <nav aria-label="On this page" className="md:sticky md:top-20 md:self-start">
        <ul className="flex gap-1 overflow-x-auto md:flex-col md:overflow-visible">
          {sections.map((section) => (
            <li key={section.id} className="relative shrink-0">
              {active === section.id && (
                <motion.span layoutId="spy-indicator" aria-hidden transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 rounded-[var(--radius-control)] bg-primary/10" />
              )}
              <a href={`#${section.id}`} aria-current={active === section.id ? "true" : undefined}
                onClick={(e) => { e.preventDefault(); refs.current[section.id]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); setActive(section.id); }}
                className={cn("relative block whitespace-nowrap rounded-[var(--radius-control)] px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active === section.id ? "font-medium text-primary" : "text-muted-foreground hover:text-foreground")}>
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0 space-y-12">
        {sections.map((section) => (
          <section key={section.id} id={section.id} ref={(el) => { refs.current[section.id] = el; }} className="scroll-mt-24">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{section.title}</h2>
            <div className="mt-3 leading-7 text-muted-foreground">{section.content}</div>
          </section>
        ))}
      </div>
    </div>
  );
}
export default ScrollSpySidebar;

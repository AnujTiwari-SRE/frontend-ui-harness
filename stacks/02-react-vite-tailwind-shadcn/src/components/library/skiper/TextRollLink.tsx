import { cn } from "../../../lib/utils";

export type TextRollLinkProps = { href: string; text: string; center?: boolean; className?: string };

/** Nav link whose letters roll upward in a stagger on hover/focus. */
export function TextRollLink({ href, text, center = false, className }: TextRollLinkProps) {
  const letters = Array.from(text);
  const delay = (i: number) => (center ? Math.abs(i - letters.length / 2) : i) * 24;
  return (
    <a href={href} aria-label={text} className={cn("group inline-block overflow-hidden font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <span aria-hidden className="flex">
        {letters.map((char, i) => (
          <span key={i} className="relative inline-block overflow-hidden">
            <span className="block transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:-translate-y-full group-focus-visible:-translate-y-full" style={{ transitionDelay: `${delay(i)}ms` }}>
              {char === " " ? "\u00A0" : char}
            </span>
            <span className="absolute left-0 top-full block text-primary transition-transform duration-300 ease-out motion-reduce:transition-none group-hover:-translate-y-full group-focus-visible:-translate-y-full" style={{ transitionDelay: `${delay(i)}ms` }}>
              {char === " " ? "\u00A0" : char}
            </span>
          </span>
        ))}
      </span>
    </a>
  );
}
export default TextRollLink;

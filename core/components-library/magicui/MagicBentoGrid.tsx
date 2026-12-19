import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export function MagicBentoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>;
}

export type MagicBentoCardProps = { icon?: ReactNode; title: string; description: string; cta?: string; href?: string; background?: ReactNode; className?: string; wide?: boolean };

export function MagicBentoCard({ icon, title, description, cta, href, background, className, wide }: MagicBentoCardProps) {
  return (
    <article className={cn("group relative flex min-h-44 flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-card-foreground shadow-sm", wide && "sm:col-span-2", className)}>
      {background ? <div className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">{background}</div> : null}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" style={{ background: "radial-gradient(320px circle at 20% 0%, color-mix(in oklch, var(--primary) 12%, transparent), transparent 70%)" }} />
      <div className="relative mt-auto">
        {icon ? <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-primary-subtle text-primary">{icon}</div> : null}
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
        {cta ? (<a href={href ?? "#"} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{cta}<ArrowRight size={15} aria-hidden="true" /></a>) : null}
      </div>
    </article>
  );
}
export default MagicBentoGrid;

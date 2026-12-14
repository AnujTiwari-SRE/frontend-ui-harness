// Clean-room pattern (21st.dev category: Hooks). Original implementation.
import type { LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ValuePropBarProps = {
  items: { icon: LucideIcon; title: string; description?: string }[];
  className?: string;
};

export function ValuePropBar({ items, className }: ValuePropBarProps) {
  return (
    <section aria-label="Why choose us" className={cn("border-y border-border bg-surface px-4 py-8 sm:px-6 lg:px-8", className)}>
      <ul className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title} className="flex items-start gap-3">
            <span className="rounded-lg border border-primary-border bg-primary-subtle p-2 text-primary"><item.icon aria-hidden className="size-5" /></span>
            <span>
              <span className="block text-sm font-medium text-foreground">{item.title}</span>
              {item.description ? <span className="mt-1 block text-sm text-muted-foreground">{item.description}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
export default ValuePropBar;

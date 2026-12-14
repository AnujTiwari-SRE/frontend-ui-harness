// Clean-room pattern (21st.dev category: Sidebars). Original implementation.
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SidebarAppNavItem = { label: string; href: string; icon: LucideIcon; badge?: string; current?: boolean };
export type SidebarAppNavProps = {
  brand: ReactNode;
  groups: { heading?: string; items: SidebarAppNavItem[] }[];
  footer?: ReactNode;
  className?: string;
};

export function SidebarAppNav({ brand, groups, footer, className }: SidebarAppNavProps) {
  return (
    <aside className={cn("flex w-64 shrink-0 flex-col border-r border-border bg-surface", className)}>
      <div className="border-b border-border px-4 py-4">{brand}</div>
      <nav aria-label="Workspace" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
        {groups.map((group, gi) => (
          <div key={group.heading ?? gi}>
            {group.heading ? <h2 className="px-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.heading}</h2> : null}
            <ul className="mt-2 flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.href}>
                  <a href={item.href} aria-current={item.current ? "page" : undefined}
                    className={cn("flex items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      item.current ? "bg-primary-subtle font-medium text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
                    <item.icon aria-hidden className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge ? <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{item.badge}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer ? <div className="border-t border-border px-4 py-4">{footer}</div> : null}
    </aside>
  );
}
export default SidebarAppNav;

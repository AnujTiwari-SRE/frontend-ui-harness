// Clean-room pattern (21st.dev category: Navigation Menus). Original implementation.
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type MegaMenuGroup = { heading: string; items: { label: string; href: string; description?: string }[] };
export type MegaMenuNavProps = {
  brand: ReactNode;
  menuLabel?: string;
  groups: MegaMenuGroup[];
  links?: { label: string; href: string }[];
  action?: { label: string; href: string };
  className?: string;
};

export function MegaMenuNav({ brand, menuLabel = "Product", groups, links = [], action, className }: MegaMenuNavProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <header className={cn("relative border-b border-border bg-background", className)} onMouseLeave={() => setOpen(false)}>
      <nav aria-label="Primary" className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <a href="/" className="mr-4 shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{brand}</a>
        <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)} onMouseEnter={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {menuLabel}<ChevronDown aria-hidden className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
        {links.map((link) => (
          <a key={link.href} href={link.href} className="hidden rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:block">{link.label}</a>
        ))}
        {action ? (
          <a href={action.href} className="ml-auto rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</a>
        ) : null}
      </nav>
      {open ? (
        <div id={panelId} className="absolute inset-x-0 top-full z-40 border-b border-border bg-popover shadow-md">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
            {groups.map((group) => (
              <div key={group.heading}>
                <h2 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.heading}</h2>
                <ul className="mt-3 flex flex-col gap-1">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <a href={item.href} onClick={() => setOpen(false)} className="block rounded-md px-2 py-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                        <span className="block text-sm font-medium text-foreground">{item.label}</span>
                        {item.description ? <span className="block text-sm text-muted-foreground">{item.description}</span> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
export default MegaMenuNav;

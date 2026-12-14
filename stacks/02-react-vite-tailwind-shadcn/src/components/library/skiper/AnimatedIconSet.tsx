import { useState } from "react";
import { Bell, Check, ChevronDown, Copy, Globe, Lock, LogOut, Mail, Menu, Music, Plus, Send, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AnimatedIconSetProps = { set?: "primary" | "secondary"; className?: string };

type IconDef = { label: string; Icon: LucideIcon; activeClass: string; toggles?: boolean };

const SETS: Record<"primary" | "secondary", IconDef[]> = {
  primary: [
    { label: "Copy", Icon: Copy, activeClass: "scale-110", toggles: true },
    { label: "Notifications", Icon: Bell, activeClass: "rotate-12", toggles: true },
    { label: "Add", Icon: Plus, activeClass: "rotate-45", toggles: true },
    { label: "Menu", Icon: Menu, activeClass: "scale-x-75", toggles: true },
    { label: "Expand", Icon: ChevronDown, activeClass: "rotate-180", toggles: true },
    { label: "Music", Icon: Music, activeClass: "-rotate-12 scale-110", toggles: true },
    { label: "Mail", Icon: Mail, activeClass: "-translate-y-0.5", toggles: true },
    { label: "Send", Icon: Send, activeClass: "translate-x-1 -translate-y-1", toggles: false },
  ],
  secondary: [
    { label: "Lock", Icon: Lock, activeClass: "[transform:rotateY(180deg)]", toggles: true },
    { label: "Log out", Icon: LogOut, activeClass: "translate-x-1", toggles: false },
    { label: "Globe", Icon: Globe, activeClass: "rotate-180", toggles: true },
    { label: "Delete", Icon: Trash2, activeClass: "-rotate-12", toggles: false },
    { label: "Warning", Icon: TriangleAlert, activeClass: "scale-110", toggles: true },
    { label: "Confirm", Icon: Check, activeClass: "scale-125", toggles: true },
  ],
};

export function AnimatedIconSet({ set = "primary", className }: AnimatedIconSetProps) {
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const press = (def: IconDef) => {
    if (def.label === "Copy") {
      void navigator.clipboard?.writeText(window.location.href).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => undefined);
    }
    if (def.toggles) setActive((a) => ({ ...a, [def.label]: !a[def.label] }));
    else { setActive((a) => ({ ...a, [def.label]: true })); window.setTimeout(() => setActive((a) => ({ ...a, [def.label]: false })), 450); }
  };
  return (
    <div className={cn("flex flex-wrap gap-2", className)} role="group" aria-label="Animated icon buttons">
      {SETS[set].map((def) => {
        const isActive = Boolean(active[def.label]);
        const Icon = def.label === "Copy" && copied ? Check : def.Icon;
        return (
          <button key={def.label} type="button" aria-label={def.label === "Copy" && copied ? "Copied" : def.label} aria-pressed={def.toggles ? isActive : undefined} onClick={() => press(def)}
            className={cn("flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", isActive ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:bg-muted")}>
            <Icon aria-hidden className={cn("h-5 w-5 transition-transform duration-300 motion-reduce:transition-none", isActive && def.activeClass)} />
          </button>
        );
      })}
    </div>
  );
}
export default AnimatedIconSet;

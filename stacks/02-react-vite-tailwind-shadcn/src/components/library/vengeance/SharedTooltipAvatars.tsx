// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type TooltipPerson = { name: string; role?: string; src?: string };
export type SharedTooltipAvatarsProps = { people?: TooltipPerson[]; className?: string };
const defaults: TooltipPerson[] = [
  { name: "Priya Nair", role: "Design" }, { name: "Marcus Lee", role: "Engineering" },
  { name: "Sofia Rossi", role: "Product" }, { name: "Ken Watanabe", role: "Data" },
  { name: "Asha Verma", role: "Support" },
];
/** Avatar stack with one shared tooltip that slides between people. */
export function SharedTooltipAvatars({ people = defaults, className }: SharedTooltipAvatarsProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [x, setX] = useState(0);
  const show = (i: number, el: HTMLElement) => {
    const wrap = wrapRef.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (wrap) setX(r.left - wrap.left + r.width / 2);
    setActive(i);
  };
  return (
    <div ref={wrapRef} className={cn("relative inline-flex pt-14", className)} onPointerLeave={() => setActive(null)}>
      <div aria-hidden={active === null} role="tooltip"
        className={cn("pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap rounded-[var(--radius-control)] bg-foreground px-3 py-2 text-center shadow-lg transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
          active !== null ? "opacity-100" : "opacity-0")}
        style={{ transform: `translate(${x}px, ${active !== null ? 0 : 4}px) translateX(-50%)` }}>
        <span className="block text-xs font-semibold text-background">{active !== null ? people[active].name : ""}</span>
        {active !== null && people[active].role
          ? <span className="block text-[11px] text-background/70">{people[active].role}</span> : null}
        <span aria-hidden className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-foreground" />
      </div>
      <div className="flex items-center">
        {people.map((person, i) => (
          <button key={person.name} type="button" aria-label={`${person.name}${person.role ? `, ${person.role}` : ""}`}
            onPointerEnter={(e) => show(i, e.currentTarget)} onFocus={(e) => show(i, e.currentTarget)} onBlur={() => setActive(null)}
            className={cn("relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-xs font-semibold text-primary ring-2 ring-background outline-none transition-transform duration-200 focus-visible:ring-ring motion-reduce:transition-none",
              active === i ? "z-10 -translate-y-1.5 scale-110" : "")}
            style={{ marginLeft: i === 0 ? 0 : -10, zIndex: active === i ? 10 : people.length - i }}>
            {person.src ? <img src={person.src} alt="" className="h-full w-full object-cover" />
              : person.name.split(" ").map((w) => w[0]).join("")}
          </button>
        ))}
      </div>
    </div>
  );
}
export default SharedTooltipAvatars;

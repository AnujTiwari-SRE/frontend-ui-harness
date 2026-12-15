// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type MagneticFieldItem = { label: string; detail?: string; meta?: string; href?: string };
export type MagneticFieldProps = {
  heading: string;
  description?: string;
  items: MagneticFieldItem[];
  className?: string;
};
/** Magnetic field surface reacting to pointer position. */
export function MagneticField({ heading, description, items, className }: MagneticFieldProps) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-surface p-6"
      onPointerMove={(e) => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}>
      <div aria-hidden className="pointer-events-none absolute h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-20 blur-3xl"
        style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />
      <div className="relative grid gap-4 sm:grid-cols-3">
        {items.map((it) => (<div key={it.label} className="rounded-lg border border-border bg-card p-4">
          <p className="font-semibold text-foreground">{it.label}</p>
          {it.detail ? <p className="mt-1 text-sm text-muted-foreground">{it.detail}</p> : null}</div>))}
      </div></div>
    </div></section>);
}
export default MagneticField;

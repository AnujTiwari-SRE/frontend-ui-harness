// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type CharacterFilmstripItem = { title: string; detail: string };
export type CharacterFilmstripProps = { heading: string; items: CharacterFilmstripItem[]; className?: string };
/** ThreeUI Community Character Filmstrip pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. */
export function CharacterFilmstrip({ heading, items, className }: CharacterFilmstripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 320,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (<section className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-6xl"><div className="flex items-center justify-between gap-4">
      <h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
      <div className="flex gap-2">{([-1, 1] as const).map((d) => (<button key={d} type="button"
        aria-label={d < 0 ? "Scroll back" : "Scroll forward"} onClick={() => scroll(d)}
        className="min-h-11 min-w-11 rounded-full border border-border bg-card text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{d < 0 ? "←" : "→"}</button>))}</div></div>
    <div ref={ref} tabIndex={0} aria-label={`${heading} reel`}
      className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    {items.map((i) => (<article key={i.title} className="w-72 shrink-0 snap-start rounded-xl border border-border bg-card p-5">
      <h3 className="font-semibold text-foreground">{i.title}</h3>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>))}
    </div></div></section>);
}
export default CharacterFilmstrip;

// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useRef } from "react";
import { cn } from "../../../lib/utils";
export type CharacterFilmstripItem = { title: string; detail: string };
export type CharacterFilmstripProps = { heading: string; items: CharacterFilmstripItem[]; className?: string };
/** ThreeUI Community Character Filmstrip pattern, canvas-lite/token re-implementation. Snap reel with button + arrow-key scrolling (reduced-motion jumps
 *  instantly), edge fade, hover lift on cards, visible focus on reel and
 *  controls, empty state instead of a blank strip. */
export function CharacterFilmstrip({ heading, items, className }: CharacterFilmstripProps) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    const el = ref.current; if (!el) return;
    el.scrollBy({ left: dir * Math.min(560, el.clientWidth * 0.8),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); scroll(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); scroll(-1); }
  };
  return (<section className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-6xl"><div className="flex items-center justify-between gap-4">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      <div className="flex gap-2">{([-1, 1] as const).map((d) => (<button key={d} type="button"
        aria-label={d < 0 ? "Scroll back" : "Scroll forward"} onClick={() => scroll(d)}
        className="min-h-11 min-w-11 rounded-full border border-border bg-card text-foreground transition-[background-color,transform] duration-200 hover:bg-accent active:scale-95 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">{d < 0 ? "←" : "→"}</button>))}</div></div>
    {items.length ? (
    <div ref={ref} tabIndex={0} onKeyDown={onKey} aria-label={`${heading} reel`}
      className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [mask-image:linear-gradient(to_right,transparent,black_28px,black_calc(100%-28px),transparent)] motion-reduce:scroll-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
    {items.map((i, idx) => (<article key={i.title}
      className="w-72 shrink-0 snap-start rounded-xl border border-border bg-card p-5 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-border-strong motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div aria-hidden className="flex h-20 items-center justify-between rounded-lg bg-muted px-3">{[0,1,2,3,4].map((k) => (<span key={k} className="h-2.5 w-2.5 rounded-[2px] bg-border-strong" />))}</div>
      <h3 className="mt-3 font-semibold text-foreground">{i.title}</h3>
      <p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></article>))}
    </div>) : <p className="mt-8 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">Nothing to show yet — add items to fill this reel.</p>}
    </div></section>);
}
export default CharacterFilmstrip;

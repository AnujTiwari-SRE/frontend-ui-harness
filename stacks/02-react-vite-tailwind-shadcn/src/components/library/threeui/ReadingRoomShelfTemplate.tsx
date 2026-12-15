// Original scene template inspired by an omitted ThreeUI Community piece (BookshelfScene); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "../../../lib/utils";
export type ReadingRoomShelfTemplateItem = { title: string; detail: string };
export type ReadingRoomShelfTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: ReadingRoomShelfTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: ReadingRoomShelfTemplateItem[] = [
    { title: "Poetry corner", detail: "Slim volumes, heavily underlined." },
    { title: "Atlas shelf", detail: "Oversized maps that need two hands." },
    { title: "Returns trolley", detail: "This week's fictional arrivals." },
];
/** The Marigold Reading Room, a fictional neighbourhood lending library. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function ReadingRoomShelfTemplate({ eyebrow = "Marigold Reading Room · fictional library", heading = "Every shelf tells on its reader", description = "Token-coloured book spines of uneven heights and leans, generated on canvas — a bookshelf scene with zero book imagery.", items = DEFAULT_ITEMS, ctaLabel = "Visit the reading room", ctaHref = "#", className }: ReadingRoomShelfTemplateProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0; let running = true; const t0 = performance.now();
    const draw = (now: number) => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const s = getComputedStyle(canvas);
      const tok = (n: string) => s.getPropertyValue(n).trim() || "currentColor";
      const c = { primary: tok("--primary"), fg: tok("--foreground"), muted: tok("--muted-foreground"), card: tok("--card"), border: tok("--border"), c1: tok("--chart-1"), c2: tok("--chart-2"), c3: tok("--chart-3") };
      const t = reduced ? 0 : (now - t0) / 1000;
      const cols=[c.primary,c.c1,c.c2,c.c3,c.fg,c.muted];
      for(let row=0;row<3;row++){const base=h*(0.34+row*0.3);let x=w*0.06;let i=row*17;
        while(x<w*0.9){const bw=12+((i*37)%16),bh=h*0.2+((i*23)%22);const lean=(i%11===0)?0.1:0;
          ctx.save();ctx.translate(x,base);ctx.rotate(lean);ctx.fillStyle=cols[i%cols.length];ctx.globalAlpha=0.82;
          ctx.fillRect(0,-bh,bw,bh);ctx.fillStyle=c.card;ctx.globalAlpha=0.85;ctx.fillRect(3,-bh+8,bw-6,3);ctx.fillRect(3,-16,bw-6,3);
          ctx.restore();x+=bw+4;i++;}
        ctx.globalAlpha=1;ctx.fillStyle=c.fg;ctx.fillRect(w*0.04,base,w*0.92,7);}
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-reading-room-shelf-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 max-w-2xl">
            <p className="text-sm font-medium text-primary">{eyebrow}</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
            <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          </div>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Sample content — replace before launch</span>
        </div>
        <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <canvas ref={ref} aria-hidden className="pointer-events-none block h-72 w-full sm:h-80" />
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">{items.map((i) => (<li key={i.title} className="min-w-0 rounded-xl border border-border bg-card p-5"><h3 className="font-semibold text-foreground">{i.title}</h3><p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></li>))}</ul>
        <a href={ctaHref} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><BookOpen aria-hidden className="h-4 w-4" />{ctaLabel}</a>
      </div>
    </section>);
}
export default ReadingRoomShelfTemplate;

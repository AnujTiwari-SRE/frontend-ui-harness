// Original scene template inspired by an omitted ThreeUI Community piece (BestsellersBookShowcase); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "../../../lib/utils";
export type StaffPicksBookShowcaseTemplateItem = { title: string; detail: string };
export type StaffPicksBookShowcaseTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: StaffPicksBookShowcaseTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: StaffPicksBookShowcaseTemplateItem[] = [
    { title: "The Salt Cartographer", detail: "Fictional novel · hardcover" },
    { title: "A Field Guide to Clouds", detail: "Fictional essays · paperback" },
    { title: "Wintering Bees", detail: "Fictional memoir · paperback" },
];
/** Foxglove Books staff picks, a fictional bookshop's seasonal showcase. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function StaffPicksBookShowcaseTemplate({ eyebrow = "Foxglove Books · fictional bookshop", heading = "This season's staff picks", description = "Three invented titles on a stepped podium, drawn as flat token-coloured covers. Swap the items prop for real catalogue entries.", items = DEFAULT_ITEMS, ctaLabel = "Shop the picks", ctaHref = "#", className }: StaffPicksBookShowcaseTemplateProps) {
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
      const cols=[c.c1,c.primary,c.c2]; const hs=[0.52,0.66,0.46];
      for(let i=0;i<3;i++){const bw=w*0.2,bh=h*hs[i],x=w*(0.16+i*0.27),y=h*0.86-bh;
        ctx.fillStyle=cols[i];ctx.beginPath();ctx.roundRect(x,y,bw,bh,6);ctx.fill();
        ctx.fillStyle=c.card;ctx.globalAlpha=0.9;ctx.fillRect(x+12,y+16,bw-24,5);ctx.fillRect(x+12,y+30,bw*0.55,5);
        ctx.globalAlpha=0.55;ctx.beginPath();ctx.arc(x+bw/2,y+bh*0.62,Math.min(bw,bh)*0.2,0,7);ctx.fill();ctx.globalAlpha=1;
        ctx.fillStyle=c.fg;ctx.fillRect(x-8,h*0.86,bw+16,8+(2-i)*0);}
      ctx.fillStyle=c.fg;ctx.fillRect(w*0.08,h*0.94,w*0.84,6);
      ctx.fillStyle=c.c2;for(let i=0;i<12;i++){ctx.globalAlpha=0.5+Math.sin(t*2+i)*0.3;ctx.beginPath();ctx.arc((i*101)%w,(i*47)%(h*0.3),2.2,0,7);ctx.fill();}
      ctx.globalAlpha=1;
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-staff-picks-book-showcase-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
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
        <a href={ctaHref} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Sparkles aria-hidden className="h-4 w-4" />{ctaLabel}</a>
      </div>
    </section>);
}
export default StaffPicksBookShowcaseTemplate;

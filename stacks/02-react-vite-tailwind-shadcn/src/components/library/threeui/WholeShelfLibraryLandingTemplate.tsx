// Original scene template inspired by an omitted ThreeUI Community piece (CompleteShelfLandingPage); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { LibraryBig } from "lucide-react";
import { cn } from "../../../lib/utils";
export type WholeShelfLibraryLandingTemplateItem = { title: string; detail: string };
export type WholeShelfLibraryLandingTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: WholeShelfLibraryLandingTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: WholeShelfLibraryLandingTemplateItem[] = [
    { title: "Scan a spine", detail: "Point, shoot, shelved in seconds." },
    { title: "Lend without losing", detail: "Due-back nudges for borrowed books." },
    { title: "Rooms and rows", detail: "Map shelves the way your home works." },
];
/** Shelfmark, a fictional home-library cataloguing app landing page. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function WholeShelfLibraryLandingTemplate({ eyebrow = "Shelfmark · fictional app", heading = "Your whole shelf, finally findable", description = "A full wall of procedural shelves behind the pitch — the heavy landing scene, kept canvas-lite with capped particles and offscreen pause.", items = DEFAULT_ITEMS, ctaLabel = "Catalogue my shelf", ctaHref = "#", className }: WholeShelfLibraryLandingTemplateProps) {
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
      for(let row=0;row<4;row++){const base=h*(0.26+row*0.21);let x=w*0.04;let i=row*29;
        while(x<w*0.94){const bw=9+((i*31)%13),bh=h*0.15+((i*19)%16);
          ctx.fillStyle=cols[i%cols.length];ctx.globalAlpha=0.8;ctx.fillRect(x,base-bh,bw,bh);
          ctx.fillStyle=c.card;ctx.globalAlpha=0.8;ctx.fillRect(x+2,base-bh+6,bw-4,2.5);x+=bw+3;i++;}
        ctx.globalAlpha=1;ctx.fillStyle=c.fg;ctx.fillRect(w*0.03,base,w*0.94,6);}
      // scanning sweep
      const sx=((t*40)%(w*1.2))-w*0.1;ctx.fillStyle=c.primary;ctx.globalAlpha=0.16;ctx.fillRect(sx,0,44,h);ctx.globalAlpha=1;
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-whole-shelf-library-landing-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><LibraryBig aria-hidden className="h-4 w-4" />{ctaLabel}</a>
            <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Sample content — replace before launch</span>
          </div>
          <ul className="mt-8 space-y-4">{items.map((i) => (<li key={i.title} className="min-w-0"><h3 className="font-semibold text-foreground">{i.title}</h3><p className="mt-1 text-sm text-pretty text-muted-foreground">{i.detail}</p></li>))}</ul>
        </div>
        <div className="relative min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <canvas ref={ref} aria-hidden className="pointer-events-none block h-80 w-full sm:h-96" />
        </div>
      </div>
    </section>);
}
export default WholeShelfLibraryLandingTemplate;

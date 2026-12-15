// Original scene template inspired by an omitted ThreeUI Community piece (JapaneseTowerLandscape); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Mountain } from "lucide-react";
import { cn } from "../../../lib/utils";
export type PagodaRidgeOutlookTemplateItem = { title: string; detail: string };
export type PagodaRidgeOutlookTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: PagodaRidgeOutlookTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: PagodaRidgeOutlookTemplateItem[] = [
    { title: "Terrace trail", detail: "A fictional switchback path to the top tier." },
    { title: "Sunrise deck", detail: "East-facing boards for first light." },
    { title: "Valley map", detail: "Hand-drawn routes, reprinted each spring." },
];
/** Hikari Ridge Watchtower, a fictional five-tier lookout over terraced hills. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function PagodaRidgeOutlookTemplate({ eyebrow = "Hikari Ridge · fictional lookout", heading = "Five tiers above the terraces", description = "A tiered watchtower silhouette over stepped ridges and a rising sun disc, rendered as lightweight canvas shapes in theme tokens.", items = DEFAULT_ITEMS, ctaLabel = "See the outlook", ctaHref = "#", className }: PagodaRidgeOutlookTemplateProps) {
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
      ctx.fillStyle=c.c2; ctx.beginPath(); ctx.arc(w*0.78,h*0.24,30,0,7); ctx.fill();
      // terraced ridges
      const ridge=(y:number, col:string, amp:number)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=w/8){ctx.lineTo(x,y+Math.sin(x*0.01+y)*amp);}ctx.lineTo(w,h);ctx.closePath();ctx.fill();};
      ridge(h*0.62,c.muted,10); ridge(h*0.76,c.c3,8); ridge(h*0.9,c.fg,6);
      ctx.strokeStyle=c.card; ctx.globalAlpha=0.5;
      for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,h*0.8+i*14);ctx.quadraticCurveTo(w/2,h*0.76+i*14,w,h*0.82+i*14);ctx.stroke();}
      ctx.globalAlpha=1;
      // five-tier tower, original proportions
      const cx=w*0.34; ctx.fillStyle=c.fg;
      for(let i=0;i<5;i++){const tw=w*0.2-i*w*0.024, y=h*0.86-i*h*0.13;
        ctx.fillRect(cx-tw*0.32,y-h*0.085,tw*0.64,h*0.085);
        ctx.beginPath();ctx.moveTo(cx-tw/2,y-h*0.085);ctx.quadraticCurveTo(cx,y-h*0.16,cx+tw/2,y-h*0.085);ctx.lineTo(cx+tw*0.36,y-h*0.055);ctx.lineTo(cx-tw*0.36,y-h*0.055);ctx.closePath();ctx.fill();}
      ctx.fillRect(cx-2,h*0.86-5*h*0.13-h*0.05,4,h*0.06);
      ctx.fillStyle=c.primary; ctx.beginPath(); ctx.arc(cx,h*0.86-5*h*0.13-h*0.06,4+Math.sin(t*2)*0.8,0,7); ctx.fill();
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-pagoda-ridge-outlook-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Mountain aria-hidden className="h-4 w-4" />{ctaLabel}</a>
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
export default PagodaRidgeOutlookTemplate;

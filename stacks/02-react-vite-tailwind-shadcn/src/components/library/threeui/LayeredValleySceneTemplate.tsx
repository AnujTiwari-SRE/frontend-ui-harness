// Original scene template inspired by an omitted ThreeUI Community piece (LandscapeScene); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Sunrise } from "lucide-react";
import { cn } from "../../../lib/utils";
export type LayeredValleySceneTemplateItem = { title: string; detail: string };
export type LayeredValleySceneTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: LayeredValleySceneTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: LayeredValleySceneTemplateItem[] = [
    { title: "Far ridge", detail: "Blue-hour silhouettes on the horizon." },
    { title: "River bend", detail: "One bright ribbon through the fields." },
    { title: "Mist band", detail: "Low cloud that lifts by mid-morning." },
];
/** The Ambermere Valley, a fictional river valley at first light. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function LayeredValleySceneTemplate({ eyebrow = "Ambermere Valley · fictional landscape", heading = "A valley in four quiet layers", description = "Parallax-free layered hills, a river ribbon and drifting mist bands. A calm scene backdrop that never intercepts clicks.", items = DEFAULT_ITEMS, ctaLabel = "Walk the valley", ctaHref = "#", className }: LayeredValleySceneTemplateProps) {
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
      ctx.fillStyle=c.c2; ctx.beginPath(); ctx.arc(w*0.5,h*0.3,34,0,7); ctx.fill();
      const layer=(y:number,col:string,amp:number,ph:number)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w;x+=16){ctx.lineTo(x,y+Math.sin(x*0.008+ph+t*0.05)*amp);}ctx.lineTo(w,h);ctx.closePath();ctx.fill();};
      layer(h*0.48,c.muted,16,0); layer(h*0.62,c.c1,14,2); layer(h*0.78,c.c3,11,4); layer(h*0.92,c.fg,7,1);
      // river ribbon
      ctx.strokeStyle=c.primary; ctx.lineWidth=7; ctx.globalAlpha=0.75; ctx.beginPath();
      ctx.moveTo(w*0.52,h*0.6); ctx.bezierCurveTo(w*0.4,h*0.74,w*0.62,h*0.84,w*0.46,h); ctx.stroke();
      ctx.lineWidth=1; ctx.globalAlpha=1;
      // mist bands
      ctx.fillStyle=c.card; for(let i=0;i<3;i++){ctx.globalAlpha=0.35;const y=h*(0.56+i*0.14);ctx.beginPath();ctx.ellipse(w/2+Math.sin(t*0.2+i)*18,y,w*0.42,10,0,0,7);ctx.fill();}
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
  return (<section data-component="threeui-layered-valley-scene-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p>
        <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <canvas ref={ref} aria-hidden className="pointer-events-none block h-80 w-full sm:h-96" />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Sunrise aria-hidden className="h-4 w-4" />{ctaLabel}</a>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Sample content — replace before launch</span>
        </div>
        <ul className="mt-8 grid gap-4 text-left sm:grid-cols-3">{items.map((i) => (<li key={i.title} className="min-w-0 rounded-xl border border-border bg-card p-5"><h3 className="font-semibold text-foreground">{i.title}</h3><p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></li>))}</ul>
      </div>
    </section>);
}
export default LayeredValleySceneTemplate;

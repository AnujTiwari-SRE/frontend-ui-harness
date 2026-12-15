// Original scene template inspired by an omitted ThreeUI Community piece (TempleNightScene); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { MoonStar } from "lucide-react";
import { cn } from "../../../lib/utils";
export type MoonlitTempleCourtTemplateItem = { title: string; detail: string };
export type MoonlitTempleCourtTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: MoonlitTempleCourtTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: MoonlitTempleCourtTemplateItem[] = [
    { title: "Lantern walk", detail: "Paper lanterns line the stone steps after dusk." },
    { title: "Pine-view rooms", detail: "Six fictional rooms facing the valley mist." },
    { title: "Morning bell", detail: "Tea is served when the courtyard bell rings." },
];
/** Aoi Lantern Court, a fictional hilltop guesthouse above a pine valley. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function MoonlitTempleCourtTemplate({ eyebrow = "Aoi Lantern Court · fictional guesthouse", heading = "Nights that glow a little slower", description = "A canvas-lite night court: layered temple roofs, a low moon and drifting lantern light, drawn from your theme tokens — no imagery, no 3D assets.", items = DEFAULT_ITEMS, ctaLabel = "Plan a quiet stay", ctaHref = "#", className }: MoonlitTempleCourtTemplateProps) {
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
      // moon + stars
      ctx.fillStyle=c.card; ctx.beginPath(); ctx.arc(w*0.8,h*0.2,26,0,7); ctx.fill();
      ctx.fillStyle=c.fg; for(let i=0;i<42;i++){ctx.globalAlpha=0.25+((i*7)%5)*0.12;ctx.beginPath();ctx.arc((i*97)%w,(i*53)%(h*0.55),1.4,0,7);ctx.fill();}
      ctx.globalAlpha=1;
      // layered roofs (original trapezoid silhouettes)
      const roof=(cx:number,y:number,rw:number,rh:number,col:string)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(cx-rw,y);ctx.quadraticCurveTo(cx,y-rh*1.7,cx+rw,y);ctx.lineTo(cx+rw*0.72,y+rh*0.35);ctx.lineTo(cx-rw*0.72,y+rh*0.35);ctx.closePath();ctx.fill();};
      roof(w*0.5,h*0.34,w*0.3,26,c.fg); roof(w*0.5,h*0.52,w*0.4,30,c.fg); roof(w*0.5,h*0.72,w*0.5,34,c.fg);
      ctx.fillStyle=c.fg; ctx.fillRect(w*0.36,h*0.72,w*0.28,h*0.28);
      // lit windows + lanterns
      ctx.fillStyle=c.c2; for(let i=0;i<5;i++){ctx.globalAlpha=0.75+Math.sin(t*2+i)*0.2;ctx.fillRect(w*0.4+i*w*0.045,h*0.8,10,14);}
      ctx.globalAlpha=1; ctx.fillStyle=c.primary;
      for(let i=0;i<14;i++){const x=(i*83+t*9*(1+(i%3)/3))%(w+30)-15;const y=h*0.62+((i*41)%(h*0.3))+Math.sin(t+i)*5;ctx.globalAlpha=0.5;ctx.beginPath();ctx.arc(x,y,3.2,0,7);ctx.fill();}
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
  return (<section data-component="threeui-moonlit-temple-court-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><MoonStar aria-hidden className="h-4 w-4" />{ctaLabel}</a>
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
export default MoonlitTempleCourtTemplate;

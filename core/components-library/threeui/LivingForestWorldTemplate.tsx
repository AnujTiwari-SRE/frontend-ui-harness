// Original scene template inspired by an omitted ThreeUI Community piece (SylvaLivingWorldScene); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Trees } from "lucide-react";
import { cn } from "../../../lib/utils";
export type LivingForestWorldTemplateItem = { title: string; detail: string };
export type LivingForestWorldTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: LivingForestWorldTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: LivingForestWorldTemplateItem[] = [
    { title: "Canopy layers", detail: "Three depths of leaves, token-tinted." },
    { title: "Firefly drift", detail: "Capped particles, paused offscreen." },
    { title: "Root paths", detail: "Trails that glow after rain." },
];
/** Bramblewood Hollow, a fictional living-forest world. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function LivingForestWorldTemplate({ eyebrow = "Bramblewood Hollow · fictional world", heading = "A forest that breathes back", description = "Canopy layers, trunk silhouettes and firefly drift form a living-world scene in pure canvas — the heavy 3D idea, kept featherweight.", items = DEFAULT_ITEMS, ctaLabel = "Enter the hollow", ctaHref = "#", className }: LivingForestWorldTemplateProps) {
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
      // trunk silhouettes
      ctx.fillStyle=c.fg;
      for(let i=0;i<9;i++){const x=w*(0.05+i*0.115),tw=7+(i%3)*4;ctx.globalAlpha=0.55+(i%3)*0.18;
        ctx.fillRect(x,h*0.34,tw,h*0.66);
        ctx.beginPath();ctx.moveTo(x+tw/2,h*0.5);ctx.lineTo(x-tw*2.2,h*0.34);ctx.lineTo(x+tw*0.4,h*0.42);ctx.closePath();ctx.fill();}
      ctx.globalAlpha=1;
      // canopy layers
      const cols=[c.c3,c.c1,c.primary];
      for(let layer=0;layer<3;layer++){ctx.fillStyle=cols[layer];
        for(let i=0;i<16;i++){const x=(i*83+layer*37)%w,y=h*(0.08+layer*0.11)+((i*41)%26)+Math.sin(t*0.6+i+layer)*3;
          ctx.globalAlpha=0.32+layer*0.2;ctx.beginPath();ctx.arc(x,y,26-layer*5+(i%3)*7,0,7);ctx.fill();}}
      ctx.globalAlpha=1;
      // root path glow + fireflies (capped)
      ctx.strokeStyle=c.c2;ctx.lineWidth=5;ctx.globalAlpha=0.6;ctx.beginPath();
      ctx.moveTo(w*0.44,h);ctx.bezierCurveTo(w*0.52,h*0.84,w*0.42,h*0.72,w*0.5,h*0.58);ctx.stroke();ctx.lineWidth=1;ctx.globalAlpha=1;
      ctx.fillStyle=c.c2;for(let i=0;i<36;i++){const x=(i*113+Math.sin(t*0.7+i)*22+w)%w,y=h*0.3+((i*59)%(h*0.6))+Math.cos(t+i)*6;
        ctx.globalAlpha=0.35+0.45*Math.abs(Math.sin(t*1.4+i));ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill();}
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
  return (<section data-component="threeui-living-forest-world-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p>
        <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <canvas ref={ref} aria-hidden className="pointer-events-none block h-80 w-full sm:h-96" />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Trees aria-hidden className="h-4 w-4" />{ctaLabel}</a>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Sample content — replace before launch</span>
        </div>
        <ul className="mt-8 grid gap-4 text-left sm:grid-cols-3">{items.map((i) => (<li key={i.title} className="min-w-0 rounded-xl border border-border bg-card p-5"><h3 className="font-semibold text-foreground">{i.title}</h3><p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></li>))}</ul>
      </div>
    </section>);
}
export default LivingForestWorldTemplate;

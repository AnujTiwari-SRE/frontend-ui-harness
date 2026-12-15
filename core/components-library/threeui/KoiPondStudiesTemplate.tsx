// Original scene template inspired by an omitted ThreeUI Community piece (KoiStudies); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Waves } from "lucide-react";
import { cn } from "../../../lib/utils";
export type KoiPondStudiesTemplateItem = { title: string; detail: string };
export type KoiPondStudiesTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: KoiPondStudiesTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: KoiPondStudiesTemplateItem[] = [
    { title: "Study I — Turning", detail: "A single arc, watched for one full minute." },
    { title: "Study II — Ripples", detail: "Rings where the surface breaks, then settles." },
    { title: "Study III — Shade", detail: "Fish resting under the lily canopy at noon." },
];
/** The Stillwater Koi Atelier, a fictional pond-side drawing studio. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function KoiPondStudiesTemplate({ eyebrow = "Stillwater Koi Atelier · fictional studio", heading = "Studies from the edge of the pond", description = "Slow ellipses, ripple rings and lily pads form a token-coloured pond study. Motion pauses offscreen and stills itself for reduced-motion.", items = DEFAULT_ITEMS, ctaLabel = "Browse the studies", ctaHref = "#", className }: KoiPondStudiesTemplateProps) {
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
      // lily pads
      ctx.fillStyle=c.c3; for(let i=0;i<7;i++){const x=(i*149)%w,y=(i*67)%h;ctx.globalAlpha=0.35;ctx.beginPath();ctx.arc(x,y,20+(i%3)*9,0.5,6.6);ctx.lineTo(x,y);ctx.fill();}
      ctx.globalAlpha=1;
      // ripples
      ctx.strokeStyle=c.primary; for(let i=0;i<6;i++){const x=(i*173+60)%w,y=(i*89+40)%h;const r=10+((t*14+i*17)%42);ctx.globalAlpha=Math.max(0,0.55-r/90);ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();}
      ctx.globalAlpha=1;
      // koi: tapered ellipses on slow arcs
      const cols=[c.c2,c.primary,c.fg,c.c1,c.c2];
      for(let i=0;i<5;i++){const a=t*0.14*(i%2?1:-1)+i*1.35;const cx=w/2+Math.cos(a)*(w*0.28-i*14),cy=h/2+Math.sin(a)*(h*0.3-i*8);
        ctx.save();ctx.translate(cx,cy);ctx.rotate(a+(i%2?Math.PI/2:-Math.PI/2));ctx.fillStyle=cols[i];
        ctx.beginPath();ctx.ellipse(0,0,26,9,0,0,7);ctx.fill();
        ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-40,-10+Math.sin(t*4+i)*3);ctx.lineTo(-40,10-Math.sin(t*4+i)*3);ctx.closePath();ctx.fill();
        ctx.fillStyle=c.card;ctx.beginPath();ctx.arc(8,-2,4,0,7);ctx.fill();ctx.restore();}
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-koi-pond-studies-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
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
        <a href={ctaHref} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Waves aria-hidden className="h-4 w-4" />{ctaLabel}</a>
      </div>
    </section>);
}
export default KoiPondStudiesTemplate;

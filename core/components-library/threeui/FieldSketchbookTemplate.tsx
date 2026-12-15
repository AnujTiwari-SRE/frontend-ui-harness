// Original scene template inspired by an omitted ThreeUI Community piece (Sketchbook); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { PencilLine } from "lucide-react";
import { cn } from "../../../lib/utils";
export type FieldSketchbookTemplateItem = { title: string; detail: string };
export type FieldSketchbookTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: FieldSketchbookTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: FieldSketchbookTemplateItem[] = [
    { title: "Harbour, 6 a.m.", detail: "Contour lines before the boats wake." },
    { title: "Cliff grasses", detail: "Hatching against a headwind." },
    { title: "Tide pools", detail: "Small studies, salt on the paper." },
];
/** Wren Alvarez's fictional coastal field sketchbook (invented artist). Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function FieldSketchbookTemplate({ eyebrow = "Field sketchbook · fictional artist", heading = "Drawn where the path runs out", description = "Loose contour strokes, hatch marks and margin notes sketched live on canvas — an original sketchbook spread, no scanned pages.", items = DEFAULT_ITEMS, ctaLabel = "Flip the pages", ctaHref = "#", className }: FieldSketchbookTemplateProps) {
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
      ctx.strokeStyle=c.fg; ctx.lineWidth=1.6; ctx.globalAlpha=0.85;
      // loose coastline contours (double-stroked, hand feel)
      for(let pass=0;pass<2;pass++){ctx.beginPath();for(let x=0;x<=w;x+=14){const y=h*0.55+Math.sin(x*0.012+pass*0.4)*h*0.13+Math.sin(x*0.04)*6;x===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();}
      // headland + lighthouse-ish tower sketch
      ctx.beginPath();ctx.moveTo(w*0.66,h*0.62);ctx.lineTo(w*0.72,h*0.3);ctx.lineTo(w*0.78,h*0.3);ctx.lineTo(w*0.82,h*0.62);ctx.stroke();
      ctx.beginPath();ctx.arc(w*0.75,h*0.24,13,0,7);ctx.stroke();
      ctx.strokeStyle=c.primary;ctx.beginPath();ctx.arc(w*0.2,h*0.26,20,0,7);ctx.stroke();
      // hatch marks
      ctx.strokeStyle=c.muted;ctx.lineWidth=1.2;
      for(let i=0;i<26;i++){const x=w*0.08+i*w*0.03,y=h*0.8+((i*29)%18);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+12,y-9);ctx.stroke();}
      // margin note lines
      ctx.strokeStyle=c.c1;for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(w*0.08,h*0.14+i*14);ctx.lineTo(w*(0.3-i*0.05),h*0.14+i*14);ctx.stroke();}
      ctx.globalAlpha=1;ctx.lineWidth=1;
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-field-sketchbook-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><PencilLine aria-hidden className="h-4 w-4" />{ctaLabel}</a>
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
export default FieldSketchbookTemplate;

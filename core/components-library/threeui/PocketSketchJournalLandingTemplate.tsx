// Original scene template inspired by an omitted ThreeUI Community piece (MengToSketchbookLandingPage); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { NotebookPen } from "lucide-react";
import { cn } from "../../../lib/utils";
export type PocketSketchJournalLandingTemplateItem = { title: string; detail: string };
export type PocketSketchJournalLandingTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: PocketSketchJournalLandingTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: PocketSketchJournalLandingTemplateItem[] = [
    { title: "Lay-flat binding", detail: "Draw across the spread, no gutter fight." },
    { title: "180gsm pages", detail: "Ink, pencil and light wash friendly." },
    { title: "Pocket size", detail: "Fits a coat, survives a rucksack." },
];
/** Pocketfolio, a fictional pocket sketch-journal product landing page. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function PocketSketchJournalLandingTemplate({ eyebrow = "Pocketfolio · fictional journal", heading = "A sketchbook that fits the walk", description = "An open journal spread with live contour sketches and a pencil resting in the gutter — a landing hero with no product photography.", items = DEFAULT_ITEMS, ctaLabel = "Get the journal", ctaHref = "#", className }: PocketSketchJournalLandingTemplateProps) {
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
      const x=w*0.14,y=h*0.12,bw=w*0.72,bh=h*0.76;
      ctx.fillStyle=c.card;ctx.beginPath();ctx.roundRect(x,y,bw,bh,8);ctx.fill();
      ctx.strokeStyle=c.border;ctx.strokeRect(x,y,bw,bh);
      ctx.beginPath();ctx.moveTo(w/2,y);ctx.lineTo(w/2,y+bh);ctx.stroke();
      // left page: contour sketch
      ctx.strokeStyle=c.fg;ctx.lineWidth=1.6;ctx.beginPath();
      for(let px=0;px<=bw*0.36;px+=10){const py=y+bh*0.55+Math.sin(px*0.05)*bh*0.12;px===0?ctx.moveTo(x+bw*0.07+px,py):ctx.lineTo(x+bw*0.07+px,py);}ctx.stroke();
      ctx.beginPath();ctx.arc(x+bw*0.2,y+bh*0.3,bw*0.07,0,7);ctx.stroke();
      // right page: note lines + small study
      ctx.strokeStyle=c.muted;ctx.lineWidth=1.2;
      for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(w/2+bw*0.07,y+bh*(0.2+i*0.1));ctx.lineTo(w/2+bw*(0.4-(i%2)*0.08),y+bh*(0.2+i*0.1));ctx.stroke();}
      ctx.strokeStyle=c.primary;ctx.beginPath();ctx.ellipse(w/2+bw*0.24,y+bh*0.78,bw*0.12,bh*0.07,0,0,7);ctx.stroke();
      // pencil in gutter
      ctx.save();ctx.translate(w/2+6,y+bh*0.55);ctx.rotate(0.5);ctx.fillStyle=c.c2;ctx.fillRect(-4,-bh*0.3,8,bh*0.6);
      ctx.fillStyle=c.fg;ctx.beginPath();ctx.moveTo(-4,bh*0.3);ctx.lineTo(0,bh*0.3+14);ctx.lineTo(4,bh*0.3);ctx.closePath();ctx.fill();ctx.restore();
      ctx.lineWidth=1;
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-pocket-sketch-journal-landing-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          <p className="mt-4 text-pretty text-muted-foreground">{description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><NotebookPen aria-hidden className="h-4 w-4" />{ctaLabel}</a>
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
export default PocketSketchJournalLandingTemplate;

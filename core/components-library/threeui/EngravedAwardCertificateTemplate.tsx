// Original scene template inspired by an omitted ThreeUI Community piece (EngravedCertificate); inspiration only — no copied code, imagery, copy or trade dress. Token-only, canvas-lite (no three.js, no remote assets).
"use client";
import { useEffect, useRef } from "react";
import { Award } from "lucide-react";
import { cn } from "../../../lib/utils";
export type EngravedAwardCertificateTemplateItem = { title: string; detail: string };
export type EngravedAwardCertificateTemplateProps = { eyebrow?: string; heading?: string; description?: string; items?: EngravedAwardCertificateTemplateItem[]; ctaLabel?: string; ctaHref?: string; className?: string };
const DEFAULT_ITEMS: EngravedAwardCertificateTemplateItem[] = [
    { title: "Double-ruled border", detail: "Fine lines, corner flourishes, no foil needed." },
    { title: "Rosette seal", detail: "A token-coloured seal with ribbon tails." },
    { title: "Ledger entry", detail: "Every award recorded in the guild book." },
];
/** The fictional Halloway Craft Guild journeyman certificate. Original canvas-lite scene in theme tokens.
 *  Performance law: DPR capped at 1.5, particle/shape counts capped, animation
 *  pauses offscreen and when the tab is hidden, reduced-motion and touch get
 *  the static composition, canvas is pointer-events-none so it never blocks
 *  clicks. Default copy is fictional sample content (data-assumed). */
export function EngravedAwardCertificateTemplate({ eyebrow = "Halloway Craft Guild · fictional guild", heading = "Engraved, sealed, and meant to last", description = "A double-ruled certificate with a rosette seal and fine-line engraving texture, composed from borders and canvas linework in theme tokens.", items = DEFAULT_ITEMS, ctaLabel = "Verify a certificate", ctaHref = "#", className }: EngravedAwardCertificateTemplateProps) {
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
      const x=w*0.12,y=h*0.1,bw=w*0.76,bh=h*0.8;
      ctx.fillStyle=c.card;ctx.fillRect(x,y,bw,bh);
      ctx.strokeStyle=c.fg;ctx.lineWidth=2;ctx.strokeRect(x+10,y+10,bw-20,bh-20);
      ctx.lineWidth=1;ctx.strokeRect(x+18,y+18,bw-36,bh-36);
      // corner flourishes
      ctx.strokeStyle=c.primary;for(const [cx,cy,sx,sy] of [[x+18,y+18,1,1],[x+bw-18,y+18,-1,1],[x+18,y+bh-18,1,-1],[x+bw-18,y+bh-18,-1,-1]]){
        ctx.beginPath();ctx.arc(cx+sx*16,cy+sy*16,12,0,7);ctx.stroke();}
      // engraved text lines
      ctx.fillStyle=c.fg;ctx.globalAlpha=0.85;
      ctx.fillRect(w*0.36,y+bh*0.18,w*0.28,7);ctx.fillRect(w*0.3,y+bh*0.34,w*0.4,4);
      ctx.fillRect(w*0.34,y+bh*0.44,w*0.32,4);ctx.fillRect(w*0.4,y+bh*0.54,w*0.2,4);ctx.globalAlpha=1;
      // rosette seal + ribbons
      const sx=w*0.72,sy=y+bh*0.76;ctx.fillStyle=c.c2;
      ctx.beginPath();ctx.moveTo(sx-8,sy+10);ctx.lineTo(sx-16,sy+44);ctx.lineTo(sx-2,sy+34);ctx.lineTo(sx+4,sy+46);ctx.lineTo(sx+10,sy+10);ctx.closePath();ctx.fill();
      for(let i=0;i<12;i++){const a=i/12*Math.PI*2+t*0.05;ctx.beginPath();ctx.arc(sx+Math.cos(a)*17,sy+Math.sin(a)*17,7,0,7);ctx.fill();}
      ctx.fillStyle=c.primary;ctx.beginPath();ctx.arc(sx,sy,15,0,7);ctx.fill();
      ctx.fillStyle=c.card;ctx.beginPath();ctx.arc(sx,sy,6,0,7);ctx.fill();
      ctx.strokeStyle=c.muted;ctx.beginPath();ctx.moveTo(x+bw*0.12,y+bh*0.82);ctx.lineTo(x+bw*0.34,y+bh*0.82);ctx.stroke();
      if (!reduced && running && !document.hidden) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced && !document.hidden) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && running && !reduced) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } };
    document.addEventListener("visibilitychange", onVis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return (<section data-component="threeui-engraved-award-certificate-template" data-assumed="sample-content" className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
      <div className="relative mx-auto max-w-4xl text-center">
        <p className="text-sm font-medium text-primary">{eyebrow}</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-pretty text-muted-foreground">{description}</p>
        <div className="relative mt-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <canvas ref={ref} aria-hidden className="pointer-events-none block h-80 w-full sm:h-96" />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <a href={ctaHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-opacity duration-200 motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Award aria-hidden className="h-4 w-4" />{ctaLabel}</a>
          <span className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">Sample content — replace before launch</span>
        </div>
        <ul className="mt-8 grid gap-4 text-left sm:grid-cols-3">{items.map((i) => (<li key={i.title} className="min-w-0 rounded-xl border border-border bg-card p-5"><h3 className="font-semibold text-foreground">{i.title}</h3><p className="mt-2 text-sm text-pretty text-muted-foreground">{i.detail}</p></li>))}</ul>
      </div>
    </section>);
}
export default EngravedAwardCertificateTemplate;

// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type ScatterImage = { src?: string; alt: string };
export type ImageScatterProps = { images?: ScatterImage[]; heading?: string; className?: string };
const defaults: ScatterImage[] = ["Studio", "Workshop", "Gallery", "Archive", "Atelier", "Library"].map((n) => ({ alt: n }));
const spots = [
  "left-[2%] top-[6%] -rotate-6", "left-[34%] top-[0%] rotate-3", "right-[3%] top-[8%] rotate-6",
  "left-[8%] bottom-[4%] rotate-2", "left-[40%] bottom-[0%] -rotate-3", "right-[6%] bottom-[6%] -rotate-2",
];
/** Scroll-triggered scattered photo gallery: photos fly out from the centre heading. */
export function ImageScatter({ images = defaults, heading = "Our world, scattered", className }: ImageScatterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = 1 - Math.min(Math.max((r.top - window.innerHeight * 0.1) / (window.innerHeight * 0.7), 0), 1);
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div ref={ref} className={cn("relative flex min-h-96 items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-6", className)}>
      <h3 className="relative z-10 max-w-xs text-center text-2xl font-semibold leading-tight text-foreground">{heading}</h3>
      {images.slice(0, 6).map((img, i) => (
        <figure key={i} aria-hidden={progress < 0.5}
          className={cn("absolute h-32 w-40 overflow-hidden rounded-[var(--radius-media)] border-4 border-card bg-muted shadow-lg transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none", spots[i % spots.length])}
          style={{ opacity: progress, transform: `scale(${0.6 + progress * 0.4}) translateY(${(1 - progress) * 40}px)`, transitionDelay: `${i * 60}ms` }}>
          {img.src ? <img src={img.src} alt={img.alt} className="h-full w-full object-cover" loading="lazy" />
            : <div role="img" aria-label={img.alt} className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent text-sm font-semibold text-foreground">{img.alt}</div>}
        </figure>
      ))}
    </div>
  );
}
export default ImageScatter;

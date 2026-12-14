import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CoverflowSlide = { src: string; alt: string; title?: string };
export type CoverflowCarouselProps = { slides: CoverflowSlide[]; variant?: "coverflow" | "creative"; className?: string };

export function CoverflowCarousel({ slides, variant = "coverflow", className }: CoverflowCarouselProps) {
  const [index, setIndex] = useState(Math.floor(slides.length / 2));
  const reduce = useReducedMotion();
  const go = (dir: number) => setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + dir)));
  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      <div className="relative h-80 w-full max-w-3xl overflow-hidden [perspective:1100px]" role="group" aria-roledescription="carousel" aria-label="Image carousel"
        tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}>
        {slides.map((slide, i) => {
          const offset = i - index;
          const abs = Math.abs(offset);
          return (
            <motion.button key={slide.src} type="button" aria-label={`Show ${slide.title ?? slide.alt}`} aria-current={offset === 0}
              onClick={() => setIndex(i)}
              animate={{
                x: offset * (variant === "creative" ? 150 : 170),
                rotateY: reduce ? 0 : offset === 0 ? 0 : offset > 0 ? -42 : 42,
                rotate: variant === "creative" && !reduce ? offset * 4 : 0,
                scale: 1 - abs * 0.12,
                opacity: abs > 3 ? 0 : 1 - abs * 0.22,
                zIndex: 20 - abs,
              }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 28 }}
              className="absolute left-1/2 top-1/2 h-64 w-48 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ marginLeft: -96, marginTop: -128, boxShadow: "var(--shadow-lg)" }}>
              <img src={slide.src} alt={slide.alt} draggable={false} className="h-full w-full object-cover" />
              {slide.title && offset === 0 && <span className="absolute inset-x-0 bottom-0 bg-foreground/70 px-3 py-2 text-left text-sm font-medium text-background">{slide.title}</span>}
            </motion.button>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous slide" className="rounded-full border border-border bg-card p-2 text-foreground hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
        <span className="text-sm tabular-nums text-muted-foreground" aria-live="polite">{index + 1} / {slides.length}</span>
        <button type="button" onClick={() => go(1)} disabled={index === slides.length - 1} aria-label="Next slide" className="rounded-full border border-border bg-card p-2 text-foreground hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight aria-hidden className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
export default CoverflowCarousel;

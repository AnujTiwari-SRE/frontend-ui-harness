import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ClipSlide = { src: string; alt: string; title?: string };
export type ClipPathCarouselProps = { slides: ClipSlide[]; autoplayMs?: number; className?: string };

export function ClipPathCarousel({ slides, autoplayMs = 0, className }: ClipPathCarouselProps) {
  const [[index, direction], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const go = (dir: number) => setState(([i]) => [(i + dir + slides.length) % slides.length, dir]);
  useEffect(() => {
    if (!autoplayMs || paused || reduce) return;
    const id = window.setInterval(() => go(1), autoplayMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplayMs, paused, reduce, slides.length]);
  const slide = slides[index];
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card", className)}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      role="group" aria-roledescription="carousel" aria-label="Image carousel">
      <div className="relative aspect-[16/9]">
        <AnimatePresence initial={false} custom={direction}>
          <motion.img key={slide.src} src={slide.src} alt={slide.alt} draggable={false}
            initial={{ clipPath: direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", scale: reduce ? 1 : 1.08 }}
            animate={{ clipPath: "inset(0 0% 0 0%)", scale: 1 }} exit={{ opacity: 0.4 }}
            transition={{ duration: reduce ? 0 : 0.65, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-0 h-full w-full object-cover" />
        </AnimatePresence>
        {slide.title && <p className="absolute bottom-4 left-4 rounded-full bg-foreground/70 px-3 py-1 text-sm font-medium text-background">{slide.title}</p>}
      </div>
      <div className="flex items-center justify-between gap-3 p-3">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-full border border-border p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
        <span aria-hidden className="flex gap-0.5">{slides.map((s, i) => <span key={s.src} className="flex h-1.5 w-6 items-center"><span className={cn("h-1.5 w-6 origin-center rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none", i === index ? "scale-x-100 bg-primary" : "scale-x-[0.25] bg-muted-foreground/40")} /></span>)}</span>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-full border border-border p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight aria-hidden className="h-4 w-4" /></button>
      </div>
      <span className="sr-only" aria-live="polite">Slide {index + 1} of {slides.length}: {slide.alt}</span>
    </div>
  );
}
export default ClipPathCarousel;

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ProgressSlide = { title: string; body?: string; image?: string };
export type ProgressCarouselProps = { slides: ProgressSlide[]; intervalMs?: number; className?: string };

export function ProgressCarousel({ slides, intervalMs = 4500, className }: ProgressCarouselProps) {
  const [[index, direction], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const go = (dir: number) => setState(([i]) => [(i + dir + slides.length) % slides.length, dir]);
  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, reduce, intervalMs, slides.length]);
  const slide = slides[index];
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-card", className)} role="group" aria-roledescription="carousel" aria-label="Showcase carousel">
      <div className="relative aspect-[16/9] overflow-hidden bg-surface">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div key={index} initial={{ x: reduce ? 0 : direction * 90, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: reduce ? 0 : direction * -90, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
            {slide.image && <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8" style={{ background: "linear-gradient(to top, var(--foreground), transparent)" }}>
              <h3 className="text-2xl font-semibold tracking-tight text-background">{slide.title}</h3>
              {slide.body && <p className="mt-1 max-w-lg text-sm text-background/80">{slide.body}</p>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center gap-3 p-3">
        <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className="rounded-full border border-border p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
        <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Slides">
          {slides.map((s, i) => (
            <button key={s.title} type="button" role="tab" aria-selected={i === index} aria-label={`Slide ${i + 1}: ${s.title}`}
              onClick={() => setState([i, i > index ? 1 : -1])}
              className="flex min-h-11 flex-1 items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span aria-hidden className="block h-1 w-full overflow-hidden rounded-full bg-muted">
                {i === index && !reduce && !paused
                  ? <motion.span key={`bar-${index}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: intervalMs / 1000, ease: "linear" }} className="block h-full origin-left bg-primary" />
                  : <span className={cn("block h-full", i <= index ? "bg-primary" : "bg-transparent")} />}
              </span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? "Resume autoplay" : "Pause autoplay"} className="rounded-full border border-border p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {paused ? <Play aria-hidden className="h-4 w-4" /> : <Pause aria-hidden className="h-4 w-4" />}
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next slide" className="rounded-full border border-border p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight aria-hidden className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
export default ProgressCarousel;

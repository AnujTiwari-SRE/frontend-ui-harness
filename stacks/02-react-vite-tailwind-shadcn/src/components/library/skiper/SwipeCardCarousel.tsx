import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SwipeCard = { title: string; image?: string; meta?: string };
export type SwipeCardCarouselProps = { cards: SwipeCard[]; className?: string };

export function SwipeCardCarousel({ cards, className }: SwipeCardCarouselProps) {
  const [[index, direction], setState] = useState<[number, number]>([0, 0]);
  const reduce = useReducedMotion();
  const go = (dir: number) => setState(([i]) => [(i + dir + cards.length) % cards.length, dir]);
  const visible = [0, 1, 2].map((offset) => cards[(index + offset) % cards.length]);
  return (
    <div className={cn("flex flex-col items-center gap-5", className)}>
      <div className="relative h-96 w-72" role="group" aria-roledescription="carousel" aria-label="Card carousel">
        {visible.map((card, offset) => (
          <motion.article key={`${card.title}-${offset}`} drag={offset === 0 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7}
            onDragEnd={(_, info) => { if (info.offset.x < -70) go(1); else if (info.offset.x > 70) go(-1); }}
            initial={false} animate={{ scale: 1 - offset * 0.05, y: offset * 14, rotate: offset === 0 ? 0 : offset % 2 ? 2 : -2, zIndex: 10 - offset }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
            className="absolute inset-0 cursor-grab overflow-hidden rounded-[var(--radius-card)] border border-border bg-card active:cursor-grabbing" style={{ boxShadow: "var(--shadow-lg)" }}>
            {card.image && <img src={card.image} alt="" draggable={false} className="h-64 w-full object-cover" />}
            <div className="p-5">
              <h3 className="font-semibold text-foreground">{card.title}</h3>
              {card.meta && <p className="mt-1 text-sm text-muted-foreground">{card.meta}</p>}
            </div>
          </motion.article>
        ))}
        <span className="sr-only" aria-live="polite">Showing {cards[index]?.title}, card {index + 1} of {cards.length}</span>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => go(-1)} aria-label="Previous card" className="rounded-full border border-border bg-card p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronLeft aria-hidden className="h-4 w-4" /></button>
        <span aria-hidden className="flex gap-0.5">{cards.map((c, i) => <span key={c.title} className="flex h-1.5 w-6 items-center"><span className={cn("h-1.5 w-6 origin-center rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none", i === index ? "scale-x-100 bg-primary" : "scale-x-[0.25] bg-muted-foreground/40")} /></span>)}</span>
        <button type="button" onClick={() => go(1)} aria-label="Next card" className="rounded-full border border-border bg-card p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ChevronRight aria-hidden className="h-4 w-4" /></button>
      </div>
      <AnimatePresence><span key={direction} className="sr-only" /></AnimatePresence>
    </div>
  );
}
export default SwipeCardCarousel;

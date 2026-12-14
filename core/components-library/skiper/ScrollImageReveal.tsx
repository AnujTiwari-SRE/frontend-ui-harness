import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type RevealImage = { src: string; alt: string; title?: string };
export type ScrollImageRevealProps = { images: RevealImage[]; className?: string };

function Layer({ image, index, total, progress, reduce }: { image: RevealImage; index: number; total: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = index / total, end = (index + 1) / total;
  const clipPath = useTransform(progress, [start, end], [
    reduce || index === 0 ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)",
    "inset(0% 0 0 0)",
  ]);
  const scale = useTransform(progress, [start, end], [reduce ? 1 : 1.12, 1]);
  return (
    <motion.figure style={{ clipPath, zIndex: index }} className="absolute inset-0 m-0">
      <motion.img src={image.src} alt={image.alt} style={{ scale }} className="h-full w-full object-cover" />
      {image.title && <figcaption className="absolute bottom-4 left-4 rounded-full bg-foreground/70 px-3 py-1 text-sm font-medium text-background">{image.title}</figcaption>}
    </motion.figure>
  );
}

export function ScrollImageReveal({ images, className }: ScrollImageRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <div ref={ref} className={cn("relative", className)} style={{ height: `${Math.max(160, images.length * 90)}dvh` }}>
      <div className="sticky top-16 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
        <div className="relative aspect-[16/10]">
          {images.map((image, i) => <Layer key={image.src} image={image} index={i} total={images.length} progress={scrollYProgress} reduce={reduce} />)}
        </div>
        <div aria-hidden className="h-1 bg-muted">
          <motion.div style={{ scaleX: barScale }} className="h-full origin-left bg-primary" />
        </div>
      </div>
    </div>
  );
}
export default ScrollImageReveal;

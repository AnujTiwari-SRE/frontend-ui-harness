import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";
export type GalleryImage = { src: string; alt: string };

export type ScrollGridRevealProps = { images: GalleryImage[]; variant?: "scatter" | "perspective"; className?: string };

function Cell({ image, index, progress, variant, reduce }: { image: GalleryImage; index: number; progress: MotionValue<number>; variant: "scatter" | "perspective"; reduce: boolean }) {
  const seed = ((index * 37) % 10) / 10;
  const start = seed * 0.35;
  const opacity = useTransform(progress, [start, start + 0.35], [reduce ? 1 : 0, 1]);
  const y = useTransform(progress, [start, start + 0.4], [reduce ? 0 : 60 + seed * 70, 0]);
  const rotate = useTransform(progress, [start, start + 0.4], [reduce ? 0 : (seed - 0.5) * (variant === "scatter" ? 16 : 6), 0]);
  const rotateX = useTransform(progress, [start, start + 0.4], [reduce || variant === "scatter" ? 0 : 55, 0]);
  const scale = useTransform(progress, [start, start + 0.4], [reduce ? 1 : 0.85, 1]);
  return (
    <motion.figure style={{ opacity, y, rotate, rotateX, scale }} className="overflow-hidden rounded-[var(--radius-media)] border border-border bg-card">
      <img src={image.src} alt={image.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
    </motion.figure>
  );
}

export function ScrollGridReveal({ images, variant = "scatter", className }: ScrollGridRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "start 25%"] });
  return (
    <div ref={ref} className={cn("grid grid-cols-2 gap-4 [perspective:900px] sm:grid-cols-3 lg:grid-cols-4", className)}>
      {images.map((img, i) => <Cell key={img.src} image={img} index={i} progress={scrollYProgress} variant={variant} reduce={reduce} />)}
    </div>
  );
}
export default ScrollGridReveal;

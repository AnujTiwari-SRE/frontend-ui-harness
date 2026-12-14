import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type GalleryImage = { src: string; alt: string };
export type ParallaxColumnsGalleryProps = { images: GalleryImage[]; columns?: number; className?: string };

function Column({ images, progress, speed, reduce }: { images: GalleryImage[]; progress: MotionValue<number>; speed: number; reduce: boolean }) {
  const y = useTransform(progress, [0, 1], [0, reduce ? 0 : speed]);
  return (
    <motion.div style={{ y }} className="flex flex-1 flex-col gap-4">
      {images.map((img) => <img key={img.src} src={img.src} alt={img.alt} loading="lazy" className="w-full rounded-[var(--radius-media)] border border-border object-cover" />)}
    </motion.div>
  );
}

export function ParallaxColumnsGallery({ images, columns = 3, className }: ParallaxColumnsGalleryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const buckets: GalleryImage[][] = Array.from({ length: columns }, () => []);
  images.forEach((img, i) => buckets[i % columns].push(img));
  const speeds = [-70, 50, -110, 80];
  return (
    <div ref={ref} className={cn("flex gap-4 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-4", className)}>
      {buckets.map((bucket, i) => <Column key={i} images={bucket} progress={scrollYProgress} speed={speeds[i % speeds.length]} reduce={reduce} />)}
    </div>
  );
}
export default ParallaxColumnsGallery;

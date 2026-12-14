import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "../../../lib/utils";

export type ParallaxImageProps = { src: string; alt: string; speed?: number; caption?: string; className?: string };

export function ParallaxImage({ src, alt, speed = 60, caption, className }: ParallaxImageProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : -speed, reduce ? 0 : speed]);
  return (
    <figure ref={ref} className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: 1.18 }} className="aspect-[16/10] w-full object-cover" />
      {caption && <figcaption className="absolute bottom-3 left-3 rounded-full bg-foreground/70 px-3 py-1 text-xs font-medium text-background">{caption}</figcaption>}
    </figure>
  );
}
export default ParallaxImage;

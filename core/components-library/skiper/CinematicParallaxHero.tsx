import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Play } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CinematicParallaxHeroProps = { image: string; imageAlt: string; title: string; subtitle?: string; onPlay?: () => void; children?: ReactNode; className?: string };

export function CinematicParallaxHero({ image, imageAlt, title, subtitle, onPlay, children, className }: CinematicParallaxHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.18]);
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const titleY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  return (
    <section ref={ref} className={cn("relative flex min-h-[80dvh] items-end overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <motion.img src={image} alt={imageAlt} style={{ scale, y }} className="absolute inset-0 h-full w-full object-cover opacity-80" />
      <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--foreground), transparent 65%)" }} />
      <motion.div style={{ y: titleY }} className="relative w-full p-5 text-background sm:p-10">
        <h2 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h2>
        {subtitle && <p className="mt-3 max-w-xl text-base opacity-80">{subtitle}</p>}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {onPlay && (
            <button type="button" onClick={onPlay} className="flex items-center gap-2 rounded-full bg-background px-5 py-2.5 font-medium text-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Play aria-hidden className="h-4 w-4" /> Watch film
            </button>
          )}
          {children}
        </div>
      </motion.div>
    </section>
  );
}
export default CinematicParallaxHero;

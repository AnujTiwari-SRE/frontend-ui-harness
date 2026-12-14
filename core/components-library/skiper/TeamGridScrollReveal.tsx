import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type TeamPerson = { name: string; role: string; image?: string };
export type TeamGridScrollRevealProps = { heading?: string; people: TeamPerson[]; className?: string };

function Person({ person, index, total, progress, reduce }: { person: TeamPerson; index: number; total: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = (index / total) * 0.7;
  const scale = useTransform(progress, [start, start + 0.3], [reduce ? 1 : 0.6, 1]);
  const opacity = useTransform(progress, [start, start + 0.3], [reduce ? 1 : 0, 1]);
  return (
    <motion.figure style={{ scale, opacity }} className="group relative overflow-hidden rounded-[var(--radius-media)] border border-border bg-card">
      {person.image
        ? <img src={person.image} alt={person.name} loading="lazy" className="aspect-[3/4] w-full object-cover grayscale transition-[filter] duration-300 group-hover:grayscale-0" />
        : <span aria-hidden className="flex aspect-[3/4] items-center justify-center bg-muted text-4xl font-semibold text-muted-foreground">{person.name.slice(0, 2).toUpperCase()}</span>}
      <figcaption className="absolute inset-x-0 bottom-0 p-3 text-background mix-blend-difference">
        <span className="block text-sm font-semibold">{person.name}</span>
        <span className="block text-xs opacity-80">{person.role}</span>
      </figcaption>
    </motion.figure>
  );
}

export function TeamGridScrollReveal({ heading = "Speakers", people, className }: TeamGridScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "start 30%"] });
  return (
    <section ref={ref} aria-label={heading} className={className}>
      <h2 className="text-4xl font-semibold tracking-tight text-foreground">{heading}</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {people.map((person, i) => <Person key={person.name} person={person} index={i} total={people.length} progress={scrollYProgress} reduce={reduce} />)}
      </div>
    </section>
  );
}
export default TeamGridScrollReveal;

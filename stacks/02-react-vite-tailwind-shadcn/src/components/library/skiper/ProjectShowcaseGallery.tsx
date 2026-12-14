import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ShowcaseProject = { title: string; category: string; year?: string; image?: string; summary?: string; href?: string };
export type ProjectShowcaseGalleryProps = { heading?: string; projects: ShowcaseProject[]; className?: string };

export function ProjectShowcaseGallery({ heading = "Selected projects", projects, className }: ProjectShowcaseGalleryProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const preview = open !== null ? projects[open] : hovered !== null ? projects[hovered] : null;
  return (
    <section aria-label={heading} className={cn("grid gap-6 md:grid-cols-2", className)}>
      <div>
        <h2 className="text-sm font-medium uppercase tracking-widest text-muted-foreground">{heading}</h2>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {projects.map((project, i) => (
            <li key={project.title}>
              <button type="button" aria-expanded={open === i} onMouseEnter={() => setHovered(i)} onFocus={() => setHovered(i)}
                onClick={() => setOpen(open === i ? null : i)}
                className="group flex w-full items-baseline justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className={cn("text-2xl font-semibold tracking-tight transition-[transform,color] duration-300 motion-reduce:transition-none", hovered === i || open === i ? "translate-x-2 text-primary" : "text-foreground")}>
                  {project.title}
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  {project.category}{project.year ? ` · ${project.year}` : ""}
                  <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && project.summary && (
                  <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3 }}
                    className="overflow-hidden pb-4 text-sm leading-6 text-muted-foreground">
                    {project.summary}
                    {project.href && <> <a href={project.href} className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Visit project</a></>}
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative hidden min-h-80 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface md:block" aria-hidden={!preview}>
        <AnimatePresence mode="wait" initial={false}>
          {preview && (
            <motion.div key={preview.title} initial={{ opacity: 0, scale: reduce ? 1 : 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.35 }} className="absolute inset-0">
              {preview.image
                ? <img src={preview.image} alt="" className="h-full w-full object-cover" />
                : <span className="flex h-full items-center justify-center text-7xl font-semibold text-muted-foreground/40">{preview.title.slice(0, 1)}</span>}
              {open !== null && (
                <button type="button" onClick={() => setOpen(null)} aria-label="Close preview" className="absolute right-3 top-3 rounded-full bg-background p-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <X aria-hidden className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        {!preview && <span className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">Hover or tap a project to preview it.</span>}
      </div>
    </section>
  );
}
export default ProjectShowcaseGallery;

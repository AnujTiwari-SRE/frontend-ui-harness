// ParallaxSceneTemplate — Blueprint 39 transparent depth-layer scene.
// Pattern adapted from google-gemini/demolab nano-banana-parallax skill
// (Apache-2.0; see THIRD-PARTY-NOTICES.md): 3 transparent planes
// (z-scene/z-mid/z-near), a declared text-safe zone, readability proven by
// scripts/check-parallax-layers.mjs. Adapted, not vendored — no upstream
// code, prompts, assets or keys. Default asset route is
// zero-spend-svg-canvas: the planes below are token-drawn shapes, so the
// scene themes itself and costs nothing. Pass image planes via `planes`
// only for a brief whose parallax_plan records the paid byok-gemini-paid
// route with its cost ack.
"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";

export type ParallaxPlaneRole = "z-scene" | "z-mid" | "z-near";
export type ParallaxPlane = {
  role: ParallaxPlaneRole;
  /** Depth travel multiplier 0-1; increases toward the viewer (z-scene <= 0.25, z-near <= 0.7). */
  depthFactor: number;
  /** Optional transparent image plane (png/webp/svg). Omit for the token-drawn default. */
  src?: string;
  alt?: string;
  decorative?: boolean;
};
export type ParallaxSceneTemplateProps = {
  heading: string;
  description?: string;
  cta?: { label: string; href: string };
  planes?: ParallaxPlane[];
  className?: string;
};

const DEFAULT_PLANES: ParallaxPlane[] = [
  { role: "z-scene", depthFactor: 0.08, decorative: true },
  { role: "z-mid", depthFactor: 0.22, decorative: true },
  { role: "z-near", depthFactor: 0.45, decorative: true },
];

// Token-drawn plane shapes (zero-spend route): ridge silhouettes clipped
// from token surfaces, so light/dark themes re-render with no asset swap.
const PLANE_SHAPE: Record<ParallaxPlaneRole, { className: string; clipPath: string }> = {
  "z-scene": {
    className: "bg-primary-subtle",
    clipPath: "polygon(0 62%, 18% 48%, 38% 58%, 58% 42%, 78% 54%, 100% 44%, 100% 100%, 0 100%)",
  },
  "z-mid": {
    className: "bg-accent",
    clipPath: "polygon(0 74%, 22% 60%, 44% 70%, 66% 56%, 86% 68%, 100% 60%, 100% 100%, 0 100%)",
  },
  "z-near": {
    className: "bg-surface",
    clipPath: "polygon(0 88%, 16% 78%, 40% 86%, 64% 76%, 84% 85%, 100% 79%, 100% 100%, 0 100%)",
  },
};

/**
 * One Blueprint 39 scene: z-scene/z-mid/z-near transparent planes travel
 * at their depth factors (transform only, rAF + lerp, gated by
 * IntersectionObserver) behind a text-safe zone with a token scrim.
 * Reduced motion and small/touch screens render the settled composition
 * (the plan's small_screen: "static" behaviour); headline and CTA are DOM
 * text in reading order and never wait on plane assets.
 */
export function ParallaxSceneTemplate({
  heading,
  description,
  cta,
  planes = DEFAULT_PLANES,
  className,
}: ParallaxSceneTemplateProps) {
  const ref = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0.5);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const small = matchMedia("(max-width: 767px), (pointer: coarse)");
    if (reduced.matches || small.matches) {
      setProgress(0.5);
      return;
    }
    let raf = 0;
    let current = 0.5;
    let target = 0.5;
    let visible = false;
    const tick = () => {
      current += (target - current) * 0.085;
      setProgress(current);
      if (Math.abs(target - current) > 0.0005 && visible) raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      const r = el.getBoundingClientRect();
      target = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) measure();
        else cancelAnimationFrame(raf);
      },
      { rootMargin: "20% 0px" },
    );
    io.observe(el);
    addEventListener("scroll", measure, { passive: true });
    addEventListener("resize", measure);
    measure();
    return () => {
      io.disconnect();
      removeEventListener("scroll", measure);
      removeEventListener("resize", measure);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={ref}
      data-component="templates-parallax-scene-template"
      aria-label={heading}
      className={cn(
        "relative isolate overflow-hidden bg-background px-4 py-20 sm:px-6 sm:py-24 lg:px-8",
        className,
      )}
    >
      {planes.map((plane) => {
        const shape = PLANE_SHAPE[plane.role];
        const travel = (progress - 0.5) * plane.depthFactor * 160;
        return (
          <div
            key={plane.role}
            data-plane-role={plane.role}
            aria-hidden={plane.decorative || !plane.alt ? true : undefined}
            className="pointer-events-none absolute inset-0 motion-reduce:transform-none"
            style={{ transform: `translateY(${travel.toFixed(2)}px)` }}
          >
            {plane.src ? (
              // Transparent image plane from the brief's parallax_plan;
              // explicit dimensions + aspect ratio keep CLS at zero.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={plane.src}
                alt={plane.decorative ? "" : (plane.alt ?? "")}
                width={1600}
                height={1000}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div
                className={cn("absolute -inset-y-16 inset-x-0", shape.className)}
                style={{ clipPath: shape.clipPath }}
              />
            )}
          </div>
        );
      })}
      <div className="relative mx-auto max-w-4xl">
        {/* Text-safe zone: token scrim behind DOM text; contrast is proven
            per theme by scripts/check-parallax-layers.mjs before build. */}
        <div className="max-w-2xl rounded-xl bg-background/80 p-5 backdrop-blur-sm sm:p-6">
          <h2 className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">
            {heading}
          </h2>
          {description ? (
            <p className="mt-4 max-w-xl text-pretty text-muted-foreground">{description}</p>
          ) : null}
          {cta ? (
            <a
              href={cta.href}
              className="mt-6 inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-[0.99] motion-reduce:transition-none"
            >
              {cta.label}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
export default ParallaxSceneTemplate;

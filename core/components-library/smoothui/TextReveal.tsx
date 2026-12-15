// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type TextRevealProps = {
  heading: string;
  description?: string;
  text: string;
  variant?: "blur-out-up" | "bottom-up-letters" | "fade-through" | "mask-reveal-up" | "per-character-rise" | "per-word-crossfade" | "soft-blur-in" | "top-down-letters";
  className?: string;
};
/** Word-by-word text reveal with reduced-motion fallback. */
export function TextReveal({ heading, description, text, variant, className }: TextRevealProps) {
  const [shown, setShown] = useState(false);
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <p className="mt-8 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
      {text.split(" ").map((word, i) => (<span key={i} className={cn("inline-block transition-[opacity,transform] duration-500 motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-2 opacity-40")} style={{ transitionDelay: `${i * 40}ms` }}>{word}&nbsp;</span>))}
    </p>
    <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{shown ? "Reset" : "Reveal text"}</button>
    </div></section>);
}
export default TextReveal;

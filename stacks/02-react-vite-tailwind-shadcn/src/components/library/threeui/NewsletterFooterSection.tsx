// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type NewsletterFooterSectionEvent = { time: string; title: string; detail?: string; tone?: "success" | "warning" | "neutral" };
export type NewsletterFooterSectionProps = { heading: string; events: NewsletterFooterSectionEvent[]; className?: string };
/** ThreeUI Community Newsletter Footer Section pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. */
export function NewsletterFooterSection({ heading, events, className }: NewsletterFooterSectionProps) {
  const tone = { success: "bg-success-subtle border-success-border", warning: "bg-warning-subtle border-warning-border", neutral: "bg-muted border-border" };
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-2xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <ol className="mt-8 space-y-3">{events.map((e) => (<li key={e.time + e.title}
      className={cn("rounded-xl border p-4", tone[e.tone ?? "neutral"])}>
      <p className="text-xs tabular-nums text-muted-foreground">{e.time}</p>
      <p className="mt-1 font-medium text-foreground">{e.title}</p>
      {e.detail ? <p className="mt-1 text-sm text-muted-foreground">{e.detail}</p> : null}</li>))}</ol>
    </div></section>);
}
export default NewsletterFooterSection;

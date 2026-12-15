// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type ActivityFeedEvent = { time: string; title: string; detail?: string; tone?: "success" | "warning" | "neutral" };
export type ActivityFeedProps = { heading: string; events: ActivityFeedEvent[]; className?: string };
/** Timestamped events with status tints. */
export function ActivityFeed({ heading, events, className }: ActivityFeedProps) {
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
export default ActivityFeed;

// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type KanbanBoardColumn = { title: string; cards: string[] };
export type KanbanBoardProps = { heading: string; columns: KanbanBoardColumn[]; className?: string };
/** Three columns with counts and keyboard-focusable cards. */
export function KanbanBoard({ heading, columns, className }: KanbanBoardProps) {
  return (<section className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-6xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <div className="mt-8 grid gap-4 md:grid-cols-3">
    {columns.map((c) => (<div key={c.title} className="rounded-xl border border-border bg-background p-4">
      <h3 className="flex items-center justify-between font-medium text-foreground">{c.title}
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{c.cards.length}</span></h3>
      <ul className="mt-4 space-y-3">{c.cards.map((card) => (<li key={card} tabIndex={0}
        className="rounded-lg border border-border bg-card p-4 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{card}</li>))}</ul>
    </div>))}</div></div></section>);
}
export default KanbanBoard;

// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type CursorCardProps = { label: string; href?: string; previewTitle: string; previewBody?: ReactNode; previewSrc?: string; className?: string };
/** Inline text link with a preview card that follows the cursor. */
export function CursorCard({ label, href, previewTitle, previewBody, previewSrc, className }: CursorCardProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const move = (e: PointerEvent) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const linkCls = "font-medium text-primary underline decoration-primary-border decoration-2 underline-offset-4 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <span ref={wrapRef} className={cn("relative inline-block", className)}
      onPointerMove={move} onPointerEnter={() => setVisible(true)} onPointerLeave={() => setVisible(false)}>
      {href
        ? <a href={href} className={linkCls} onFocus={() => setVisible(true)} onBlur={() => setVisible(false)}>{label}</a>
        : <button type="button" className={linkCls} onFocus={() => setVisible(true)} onBlur={() => setVisible(false)}>{label}</button>}
      <span aria-hidden={!visible}
        className={cn("pointer-events-none absolute z-40 w-60 -translate-x-1/2 overflow-hidden rounded-[var(--radius-card)] border border-border bg-popover text-popover-foreground shadow-lg transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
          visible ? "opacity-100" : "opacity-0")}
        style={{ left: pos.x, top: pos.y - 16, transform: `translate(-50%, -100%) rotate(${visible ? -2 : 0}deg) scale(${visible ? 1 : 0.94})` }}>
        {previewSrc ? <img src={previewSrc} alt="" className="h-28 w-full object-cover" />
          : <span className="flex h-24 items-center justify-center bg-gradient-to-br from-primary-subtle to-accent text-sm font-semibold text-foreground">{previewTitle}</span>}
        <span className="block p-4">
          <span className="block text-sm font-semibold">{previewTitle}</span>
          {previewBody ? <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{previewBody}</span> : null}
        </span>
      </span>
    </span>
  );
}
export default CursorCard;

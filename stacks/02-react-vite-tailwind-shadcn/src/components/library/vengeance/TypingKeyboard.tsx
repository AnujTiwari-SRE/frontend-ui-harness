// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type TypingKeyboardProps = { phrases?: string[]; className?: string };
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
/** Isometric keyboard that auto-types phrases on its little screen, keys lighting in sync. */
export function TypingKeyboard({ phrases = ["hello world", "ship it today", "type less, build more"], className }: TypingKeyboardProps) {
  const [text, setText] = useState("");
  const [activeKey, setActiveKey] = useState<string | null>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setText(phrases[0] ?? ""); return; }
    let phrase = 0, char = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const current = phrases[phrase % phrases.length] ?? "";
      if (!deleting) {
        char += 1;
        setText(current.slice(0, char));
        setActiveKey((current[char - 1] ?? "").toUpperCase() || null);
        if (char >= current.length) { deleting = true; timer = setTimeout(step, 1600); return; }
        timer = setTimeout(step, 95);
      } else {
        char -= 1;
        setText(current.slice(0, Math.max(char, 0)));
        setActiveKey(null);
        if (char <= 0) { deleting = false; phrase += 1; timer = setTimeout(step, 420); return; }
        timer = setTimeout(step, 38);
      }
    };
    timer = setTimeout(step, 400);
    return () => clearTimeout(timer);
  }, [phrases]);
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="mx-auto mb-5 flex h-16 max-w-sm items-center rounded-md border border-border bg-foreground px-4 font-mono text-base text-background shadow-sm" aria-live="polite">
        {text}
        <span aria-hidden className="ml-0.5 inline-block h-5 w-2 animate-pulse bg-primary motion-reduce:animate-none" />
      </div>
      <div aria-hidden className="mx-auto max-w-md space-y-2 [transform:perspective(700px)_rotateX(38deg)]">
        {ROWS.map((row, ri) => (
          <div key={row} className="flex justify-center gap-1.5" style={{ paddingLeft: ri * 18 }}>
            {Array.from(row).map((k) => (
              <span key={k} className={cn("flex h-10 w-9 items-center justify-center rounded-md border-b-4 text-sm font-medium shadow-xs transition-[transform,background-color,color] duration-100 motion-reduce:transition-none",
                activeKey === k ? "translate-y-1 border-primary-border bg-primary text-primary-foreground" : "border-border-strong bg-card text-card-foreground")}>{k}</span>
            ))}
          </div>
        ))}
        <div className="flex justify-center">
          <span className={cn("flex h-10 w-48 items-center justify-center rounded-md border-b-4 text-xs shadow-xs transition-[transform,background-color] duration-100 motion-reduce:transition-none",
            activeKey === " " ? "translate-y-1 border-primary-border bg-primary text-primary-foreground" : "border-border-strong bg-card text-muted-foreground")}>space</span>
        </div>
      </div>
    </div>
  );
}
export default TypingKeyboard;

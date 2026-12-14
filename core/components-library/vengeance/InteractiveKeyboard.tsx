// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type InteractiveKeyboardProps = { className?: string; showTyped?: boolean };
const ROWS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
/** On-screen keyboard that mirrors real key presses; also clickable. */
export function InteractiveKeyboard({ className, showTyped = true }: InteractiveKeyboardProps) {
  const [pressed, setPressed] = useState<Set<string>>(new Set());
  const [typed, setTyped] = useState("");
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      setPressed((s) => new Set(s).add(k));
      if (e.key.length === 1) setTyped((t) => (t + e.key).slice(-42));
      if (e.key === "Backspace") setTyped((t) => t.slice(0, -1));
      if (e.key === " ") setTyped((t) => (t + " ").slice(-42));
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
      setPressed((s) => { const next = new Set(s); next.delete(k); return next; });
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  const tap = (k: string) => {
    setPressed((s) => new Set(s).add(k));
    setTyped((t) => (k === " " ? t + " " : k === "⌫" ? t.slice(0, -1) : t + k.toLowerCase()).slice(-42));
    setTimeout(() => setPressed((s) => { const next = new Set(s); next.delete(k); return next; }), 160);
  };
  const keyCls = (k: string) => cn(
    "flex h-11 min-w-9 flex-1 items-center justify-center rounded-md border text-sm font-medium shadow-xs outline-none transition-[transform,background-color,color] duration-100 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
    pressed.has(k) || (k === " " && pressed.has(" "))
      ? "translate-y-0.5 border-primary-border bg-primary text-primary-foreground"
      : "border-border bg-card text-card-foreground hover:border-border-strong");
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      {showTyped ? (
        <p aria-live="polite" className="mb-4 flex h-10 items-center rounded-md border border-border bg-background px-3 font-mono text-sm text-foreground">
          {typed || <span className="text-muted-foreground">Start typing…</span>}
          <span aria-hidden className="ml-0.5 inline-block h-4 w-px animate-pulse bg-primary motion-reduce:animate-none" />
        </p>
      ) : null}
      <div className="space-y-2" role="group" aria-label="Interactive keyboard">
        {ROWS.map((row, ri) => (
          <div key={row} className="flex gap-1.5" style={{ paddingLeft: ri * 14, paddingRight: ri * 6 }}>
            {Array.from(row).map((k) => (
              <button key={k} type="button" onClick={() => tap(k)} aria-label={`Key ${k}`} className={keyCls(k)}>{k}</button>
            ))}
            {ri === 3 ? <button type="button" onClick={() => tap("⌫")} aria-label="Backspace" className={cn(keyCls("⌫"), "flex-[1.6]")}>⌫</button> : null}
          </div>
        ))}
        <div className="flex gap-1.5 px-16">
          <button type="button" onClick={() => tap(" ")} aria-label="Space" className={keyCls(" ")}>Space</button>
        </div>
      </div>
    </div>
  );
}
export default InteractiveKeyboard;

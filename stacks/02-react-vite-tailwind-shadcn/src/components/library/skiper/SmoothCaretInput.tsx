import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type SmoothCaretInputProps = {
  label?: string; placeholder?: string; type?: "text" | "password" | "email";
  value?: string; onChange?: (value: string) => void; className?: string;
};

/** Input with a spring-animated caret that glides to the insertion point. Native editing is untouched. */
export function SmoothCaretInput({ label = "Text", placeholder, type = "text", value, onChange, className }: SmoothCaretInputProps) {
  const [internal, setInternal] = useState("");
  const current = value ?? internal;
  const [caret, setCaret] = useState<{ x: number; visible: boolean }>({ x: 0, visible: false });
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const measure = () => {
    const input = inputRef.current;
    if (!input) return;
    const start = input.selectionStart ?? current.length;
    const end = input.selectionEnd ?? start;
    if (document.activeElement !== input || start !== end) { setCaret((c) => ({ ...c, visible: false })); return; }
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const style = getComputedStyle(input);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    const shown = type === "password" ? "•".repeat(start) : current.slice(0, start);
    const textWidth = ctx.measureText(shown).width;
    const paddingLeft = Number.parseFloat(style.paddingLeft) || 0;
    setCaret({ x: paddingLeft + textWidth - input.scrollLeft, visible: true });
  };

  useEffect(() => { measure(); });
  useEffect(() => {
    document.addEventListener("selectionchange", measure);
    return () => document.removeEventListener("selectionchange", measure);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  return (
    <div className={cn("w-full max-w-sm", className)}>
      <label htmlFor="smooth-caret-input" className="text-sm font-medium text-foreground">{label}</label>
      <div className="relative mt-2 rounded-[var(--radius-control)] border border-border bg-card focus-within:ring-2 focus-within:ring-ring" style={{ boxShadow: "var(--shadow-sm)" }}>
        <input id="smooth-caret-input" ref={inputRef} type={type} value={current} placeholder={placeholder} autoComplete="off"
          onChange={(e) => { setInternal(e.target.value); onChange?.(e.target.value); }}
          onFocus={measure} onBlur={() => setCaret((c) => ({ ...c, visible: false }))} onClick={measure} onKeyUp={measure}
          className="w-full bg-transparent px-3.5 py-2.5 text-base text-foreground outline-none [caret-color:transparent] placeholder:text-muted-foreground md:text-sm" />
        <motion.span aria-hidden animate={{ x: caret.x, opacity: caret.visible ? 1 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 36, mass: 0.6 }}
          className="pointer-events-none absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary" />
      </div>
    </div>
  );
}
export default SmoothCaretInput;

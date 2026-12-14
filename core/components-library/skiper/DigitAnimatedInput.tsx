import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type DigitAnimatedInputProps = { label?: string; maxLength?: number; value?: string; onChange?: (value: string) => void; className?: string };

/** Numeric field whose digits roll in individually as they are typed. */
export function DigitAnimatedInput({ label = "Enter a number", maxLength = 8, value, onChange, className }: DigitAnimatedInputProps) {
  const [internal, setInternal] = useState("");
  const current = value ?? internal;
  const reduce = useReducedMotion();
  const update = (next: string) => {
    const digits = next.replace(/\D/g, "").slice(0, maxLength);
    setInternal(digits);
    onChange?.(digits);
  };
  return (
    <div className={cn("w-full max-w-sm", className)}>
      <label htmlFor="digit-input" className="text-sm font-medium text-foreground">{label}</label>
      <div className="relative mt-2 rounded-[var(--radius-card)] border border-border bg-card px-5 py-4 focus-within:ring-2 focus-within:ring-ring" style={{ boxShadow: "var(--shadow-sm)" }}>
        <div aria-hidden className="flex min-h-12 items-center gap-1 text-5xl font-semibold tabular-nums tracking-tight text-foreground">
          <AnimatePresence initial={false} mode="popLayout">
            {Array.from(current).map((digit, i) => (
              <motion.span key={`${i}-${digit}`} initial={{ y: reduce ? 0 : 26, opacity: 0, rotateX: reduce ? 0 : 60 }} animate={{ y: 0, opacity: 1, rotateX: 0 }} exit={{ y: reduce ? 0 : -26, opacity: 0 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }} className="inline-block">
                {digit}
              </motion.span>
            ))}
          </AnimatePresence>
          {current.length === 0 && <span className="text-muted-foreground/50">000</span>}
          <span aria-hidden className="ml-1 h-10 w-0.5 bg-primary motion-safe:animate-pulse" />
        </div>
        <input id="digit-input" inputMode="numeric" autoComplete="off" value={current} onChange={(e) => update(e.target.value)}
          aria-describedby="digit-hint" className="absolute inset-0 h-full w-full cursor-text opacity-0" />
      </div>
      <p id="digit-hint" className="mt-2 text-xs text-muted-foreground">{current.length} / {maxLength} digits</p>
    </div>
  );
}
export default DigitAnimatedInput;

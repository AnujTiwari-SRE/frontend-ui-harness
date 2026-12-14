import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Shuffle } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AnimatedNumberSuiteProps = { value?: number; prefix?: string; suffix?: string; mode?: "count" | "countdown" | "random"; countdownSeconds?: number; className?: string };

function useTween(target: number, duration = 700) {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);
  useEffect(() => {
    const from = fromRef.current;
    if (from === target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setDisplay(target); fromRef.current = target; return; }
    let raf = 0; const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (target - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick); else fromRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return display;
}

export function AnimatedNumberSuite({ value = 1000000, prefix = "", suffix = "", mode = "count", countdownSeconds = 90, className }: AnimatedNumberSuiteProps) {
  const [random, setRandom] = useState(value);
  const [remaining, setRemaining] = useState(countdownSeconds);
  const [running, setRunning] = useState(false);
  const target = mode === "random" ? random : value;
  const display = useTween(target);
  useEffect(() => {
    if (!running || remaining <= 0) return;
    const id = window.setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);
  const btn = "flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  if (mode === "countdown") {
    const mm = String(Math.floor(remaining / 60)).padStart(2, "0"), ss = String(remaining % 60).padStart(2, "0");
    return (
      <div className={cn("flex flex-col items-start gap-3", className)}>
        <p className="text-5xl font-semibold tabular-nums tracking-tight text-foreground" role="timer" aria-label={`${remaining} seconds remaining`}>{mm}:{ss}</p>
        <div className="flex gap-2">
          <button type="button" className={btn} onClick={() => setRunning((r) => !r)} aria-pressed={running}>{running ? <Pause aria-hidden className="h-3.5 w-3.5" /> : <Play aria-hidden className="h-3.5 w-3.5" />}{running ? "Pause" : "Start"}</button>
          <button type="button" className={btn} onClick={() => { setRemaining(countdownSeconds); setRunning(false); }}><RotateCcw aria-hidden className="h-3.5 w-3.5" />Reset</button>
        </div>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col items-start gap-3", className)}>
      <p className="text-5xl font-semibold tabular-nums tracking-tight text-foreground" aria-live="polite">
        {prefix}{Math.round(display).toLocaleString("en-IN")}{suffix}
      </p>
      {mode === "random" && (
        <button type="button" className={btn} onClick={() => setRandom(Math.floor(Math.random() * value * 1.5))}>
          <Shuffle aria-hidden className="h-3.5 w-3.5" />Shuffle number
        </button>
      )}
    </div>
  );
}
export default AnimatedNumberSuite;

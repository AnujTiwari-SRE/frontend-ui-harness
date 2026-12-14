// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import { Sparkles, Loader2, Check } from "lucide-react";
import { cn } from "../../../lib/utils";
export type GenerateButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> & {
  label?: string; busyLabel?: string; doneLabel?: string; onGenerate?: () => Promise<void> | void;
};
/** AI-generate button with idle, working (spinner + shimmer) and done states. */
export function GenerateButton({ label = "Generate", busyLabel = "Generating", doneLabel = "Done", onGenerate, className, disabled, ...props }: GenerateButtonProps) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const run = async () => {
    if (state === "busy") return;
    setState("busy");
    try { await onGenerate?.(); setState("done"); }
    catch { setState("idle"); return; }
    timer.current = setTimeout(() => setState("idle"), 2200);
  };
  const Icon = state === "busy" ? Loader2 : state === "done" ? Check : Sparkles;
  return (
    <button type="button" {...props} disabled={disabled || state === "busy"} onClick={run} aria-live="polite"
      className={cn("group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-primary-border bg-primary-subtle px-5 py-2.5 text-sm font-medium text-foreground shadow-xs outline-none transition-colors duration-200 hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-wait disabled:opacity-80", className)}>
      {state === "busy" ? <span aria-hidden className="absolute inset-0 animate-pulse bg-primary/15 motion-reduce:animate-none" /> : null}
      <Icon aria-hidden className={cn("relative h-4 w-4 text-primary transition-colors group-hover:text-primary-foreground", state === "busy" && "animate-spin motion-reduce:animate-none")} />
      <span className="relative">{state === "busy" ? busyLabel : state === "done" ? doneLabel : label}</span>
    </button>
  );
}
export default GenerateButton;

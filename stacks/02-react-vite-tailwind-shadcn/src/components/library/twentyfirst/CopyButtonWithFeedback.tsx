// Clean-room pattern (21st.dev category: Buttons). Original implementation.
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CopyButtonWithFeedbackProps = {
  value: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
};

export function CopyButtonWithFeedback({ value, label = "Copy", copiedLabel = "Copied", className }: CopyButtonWithFeedbackProps) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2000);
  };
  return (
    <button type="button" onClick={copy} aria-live="polite"
      className={cn("inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", className)}>
      {state === "copied" ? <Check aria-hidden className="size-4 text-success" /> : <Copy aria-hidden className="size-4" />}
      {state === "copied" ? copiedLabel : state === "failed" ? "Copy failed" : label}
    </button>
  );
}
export default CopyButtonWithFeedback;

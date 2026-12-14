// Clean-room pattern (21st.dev category: AI Chats). Original implementation.
import { useState } from "react";
import { Bot, Check, Copy, RotateCcw, Square } from "lucide-react";
import { cn } from "../../../lib/utils";

export type StreamingResponseCardProps = {
  content: string;
  streaming?: boolean;
  assistantName?: string;
  onStop?: () => void;
  onRetry?: () => void;
  className?: string;
};

export function StreamingResponseCard({ content, streaming = false, assistantName = "Assistant", onStop, onRetry, className }: StreamingResponseCardProps) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <article aria-label={`${assistantName} response`} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Bot aria-hidden className="size-4 text-primary" />{assistantName}
        {streaming ? <span role="status" className="text-xs font-normal text-muted-foreground">Writing…</span> : null}
      </div>
      <p aria-live={streaming ? "polite" : undefined} className="mt-3 text-sm text-pretty whitespace-pre-wrap text-foreground">
        {content}
        {streaming ? <span aria-hidden className="ml-1 inline-block h-4 w-2 animate-pulse bg-primary align-text-bottom motion-reduce:animate-none" /> : null}
      </p>
      <div className="mt-4 flex gap-2 border-t border-border pt-4">
        {streaming && onStop ? (
          <button type="button" onClick={onStop} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <Square aria-hidden className="size-3.5" />Stop
          </button>
        ) : null}
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          {copied ? <Check aria-hidden className="size-3.5 text-success" /> : <Copy aria-hidden className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
        {onRetry ? (
          <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <RotateCcw aria-hidden className="size-3.5" />Retry
          </button>
        ) : null}
      </div>
    </article>
  );
}
export default StreamingResponseCard;

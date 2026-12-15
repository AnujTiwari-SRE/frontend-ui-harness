// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type AiConversationItem = { label: string; detail?: string; meta?: string; href?: string };
export type AiConversationProps = {
  heading: string;
  description?: string;
  items: AiConversationItem[];
  placeholder?: string;
  onSend?: (text: string) => void;
  className?: string;
};
/** AI conversation thread with composer. */
export function AiConversation({ heading, description, items, placeholder = "Ask a follow-up", onSend, className }: AiConversationProps) {
  const [draft, setDraft] = useState(""); const [sent, setSent] = useState<string[]>([]); const id = useId();
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <ol className="mt-8 space-y-3" aria-label={heading}>
      {items.map((it) => (<li key={it.label + (it.detail ?? "")} className={cn("max-w-[85%] rounded-xl border p-4",
        it.meta === "you" ? "ml-auto border-primary-border bg-primary-subtle" : "border-border bg-card")}>
        <p className="text-xs font-medium text-muted-foreground">{it.label}</p>
        <p className="mt-1 text-pretty text-foreground">{it.detail}</p></li>))}
      {sent.map((text, i) => (<li key={i} className="ml-auto max-w-[85%] rounded-xl border border-primary-border bg-primary-subtle p-4">
        <p className="text-xs font-medium text-muted-foreground">You</p><p className="mt-1 text-pretty text-foreground">{text}</p></li>))}
    </ol>
    <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; setSent([...sent, draft.trim()]); onSend?.(draft.trim()); setDraft(""); }}>
      <label htmlFor={id} className="sr-only">{placeholder}</label>
      <input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder} className="min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Send</button>
    </form>
    </div></section>);
}
export default AiConversation;

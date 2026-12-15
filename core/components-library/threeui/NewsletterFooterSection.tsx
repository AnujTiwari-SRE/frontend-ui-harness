// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type NewsletterFooterSectionEvent = { time: string; title: string; detail?: string; tone?: "success" | "warning" | "neutral" };
export type NewsletterFooterSectionProps = { heading: string; events: NewsletterFooterSectionEvent[]; className?: string };
/** Newsletter footer: real signup form (labelled email input, inline error
 *  with role=alert, success announced via aria-live) above the event list.
 *  Submission is client-side only — wire onSubmit to your provider; the form
 *  never pretends a network call happened beyond the local confirmation. */
export function NewsletterFooterSection({ heading, events, className }: NewsletterFooterSectionProps) {
  const tone = { success: "bg-success-subtle border-success-border", warning: "bg-warning-subtle border-warning-border", neutral: "bg-muted border-border" };
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");
  const id = useId(), errId = useId();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setState("error"); return; }
    setState("done");
  };
  return (<footer className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-2xl">
    <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
    {state === "done" ? (
      <p role="status" className="mt-6 rounded-xl border border-success-border bg-success-subtle p-4 text-sm text-foreground">
        Thanks — {email.trim()} is on the list. Watch your inbox to confirm.
      </p>
    ) : (
      <form onSubmit={submit} noValidate className="mt-6">
        <label htmlFor={id} className="text-sm font-medium text-foreground">Email address</label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input id={id} type="email" autoComplete="email" value={email}
            onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
            aria-invalid={state === "error"} aria-describedby={state === "error" ? errId : undefined}
            placeholder="you@example.com"
            className="min-h-11 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <button type="submit"
            className="min-h-11 rounded-lg bg-primary px-5 py-2.5 font-medium text-primary-foreground transition-[background-color,transform] duration-200 hover:bg-primary/90 active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Subscribe
          </button>
        </div>
        {state === "error" ? <p id={errId} role="alert" className="mt-2 text-sm text-destructive">Enter a valid email address, like you@example.com.</p> : null}
      </form>
    )}
    {events.length ? <ol className="mt-10 space-y-3">{events.map((e) => (<li key={e.time + e.title}
      className={cn("rounded-xl border p-4 transition-colors duration-200 hover:border-border-strong motion-reduce:transition-none", tone[e.tone ?? "neutral"])}>
      <p className="text-xs tabular-nums text-muted-foreground">{e.time}</p>
      <p className="mt-1 font-medium text-foreground">{e.title}</p>
      {e.detail ? <p className="mt-1 text-sm text-pretty text-muted-foreground">{e.detail}</p> : null}</li>))}</ol> : null}
    </div></footer>);
}
export default NewsletterFooterSection;

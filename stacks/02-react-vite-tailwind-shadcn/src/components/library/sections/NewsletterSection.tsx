import { useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type NewsletterSectionProps = {
  heading: string;
  subcopy?: string;
  /** What subscribers get and how often — supplied facts, no invented counts. */
  expectation?: string;
  placeholder?: string;
  submitLabel?: string;
  privacyNote?: ReactNode;
  /** Resolve to confirm subscription; reject/throw to show the error state. */
  onSubscribe: (email: string) => Promise<void>;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Newsletter capture with idle / submitting / success / error states,
 * labelled input, and an aria-live status line. No subscriber counts
 * unless the caller supplies a real one in `expectation`.
 */
export function NewsletterSection({ heading, subcopy, expectation, placeholder = "you@company.com", submitLabel = "Subscribe", privacyNote, onSubscribe, headingId, assumed = false, className }: NewsletterSectionProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  const inputId = `${id}-email`;
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "submitting") return;
    setState("submitting");
    setMessage("");
    try {
      await onSubscribe(email.trim());
      setState("success");
      setMessage("Subscribed. Check your inbox to confirm.");
    } catch {
      setState("error");
      setMessage("That did not go through. Check the address and try again.");
    }
  };
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "newsletter-content" : undefined} className={cn("border-y border-border bg-surface text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-md)] text-center">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
        {expectation ? <p className="pt-2 text-sm text-muted-foreground">{expectation}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {state === "success" ? (
          <p className="mx-auto mt-8 inline-flex items-center gap-2 rounded-[var(--radius-card)] border border-success-border bg-success-subtle px-5 py-3 text-sm font-medium">
            <CheckCircle2 size={16} aria-hidden="true" className="text-success" />{message}
          </p>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" noValidate={false}>
            <label htmlFor={inputId} className="sr-only">Email address</label>
            <input id={inputId} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} aria-invalid={state === "error"} className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-input bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            <button type="submit" disabled={state === "submitting"} className="group inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity duration-[var(--duration-fast)] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {state === "submitting" ? "Subscribing…" : submitLabel}
              <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-[var(--duration-fast)] group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </button>
          </form>
        )}
        <p aria-live="polite" className={cn("pt-3 text-sm", state === "error" ? "text-destructive" : "sr-only")}>{state === "error" ? message : ""}</p>
        {privacyNote ? <p className="pt-2 text-xs leading-5 text-muted-foreground">{privacyNote}</p> : null}
      </div>
    </section>
  );
}
export default NewsletterSection;

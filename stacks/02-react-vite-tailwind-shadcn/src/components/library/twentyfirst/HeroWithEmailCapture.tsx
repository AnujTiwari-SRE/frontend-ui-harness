// Clean-room pattern (21st.dev categories: Heroes, Forms). Original implementation.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "../../../lib/utils";

export type HeroWithEmailCaptureProps = {
  title: ReactNode;
  description?: string;
  inputLabel?: string;
  placeholder?: string;
  submitLabel?: string;
  note?: string;
  onSubmit?: (email: string) => void;
  className?: string;
};

export function HeroWithEmailCapture({ title, description, inputLabel = "Email address", placeholder = "you@company.com", submitLabel = "Get started", note, onSubmit, className }: HeroWithEmailCaptureProps) {
  const headingId = useId();
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    onSubmit?.(email.trim());
    setDone(true);
  };
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <h1 id={headingId} className="text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl">{title}</h1>
        {description ? <p className="max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">{description}</p> : null}
        {done ? (
          <p role="status" className="inline-flex items-center gap-2 rounded-lg border border-success-border bg-success-subtle px-4 py-3 text-sm font-medium text-success">
            <CheckCircle2 aria-hidden className="size-4" />Thanks — check your inbox to continue.
          </p>
        ) : (
          <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <label htmlFor={inputId} className="sr-only">{inputLabel}</label>
            <input id={inputId} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder}
              className="min-w-0 flex-1 rounded-lg border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm" />
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {submitLabel}<ArrowRight aria-hidden className="size-4" />
            </button>
          </form>
        )}
        {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      </div>
    </section>
  );
}
export default HeroWithEmailCapture;

// Clean-room pattern (21st.dev categories: Sign ups, Forms). Original implementation.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SignUpCardProps = {
  heading?: string;
  description?: string;
  benefits?: string[];
  termsHref?: string;
  privacyHref?: string;
  signInAction?: { label: string; href: string };
  onSubmit?: (values: { name: string; email: string; password: string }) => void;
  className?: string;
};

export function SignUpCard({ heading = "Create your account", description, benefits = [], termsHref, privacyHref, signInAction, onSubmit, className }: SignUpCardProps) {
  const headingId = useId();
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ name: name.trim(), email: email.trim(), password });
  };
  const inputClass = "mt-2 w-full rounded-lg border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm";
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-xl border border-border bg-card shadow-md lg:grid-cols-2">
        <div className="flex flex-col gap-4 bg-surface p-6 sm:p-8">
          <h1 id={headingId} className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h1>
          {description ? <p className="text-sm text-pretty text-muted-foreground">{description}</p> : null}
          {benefits.length ? (
            <ul className="mt-2 flex flex-col gap-2">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2 text-sm text-foreground">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />{benefit}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="p-6 sm:p-8">
          <form onSubmit={submit} className="flex flex-col gap-4">
            <div>
              <label htmlFor={nameId} className="text-sm font-medium text-foreground">Full name</label>
              <input id={nameId} type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor={emailId} className="text-sm font-medium text-foreground">Email address</label>
              <input id={emailId} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={inputClass} />
            </div>
            <div>
              <label htmlFor={passwordId} className="text-sm font-medium text-foreground">Password</label>
              <input id={passwordId} type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
              <p className="mt-1 text-xs text-muted-foreground">At least 8 characters.</p>
            </div>
            <button type="submit" className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Create account</button>
          </form>
          {termsHref || privacyHref ? (
            <p className="mt-4 text-xs text-pretty text-muted-foreground">
              By continuing you agree to the{" "}
              {termsHref ? <a href={termsHref} className="underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">terms</a> : "terms"}
              {" "}and{" "}
              {privacyHref ? <a href={privacyHref} className="underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">privacy policy</a> : "privacy policy"}.
            </p>
          ) : null}
          {signInAction ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account?{" "}
              <a href={signInAction.href} className="font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{signInAction.label}</a>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
export default SignUpCard;

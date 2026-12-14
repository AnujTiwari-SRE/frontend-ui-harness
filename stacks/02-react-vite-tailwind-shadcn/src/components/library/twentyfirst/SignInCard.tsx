// Clean-room pattern (21st.dev categories: Sign Ins, Forms). Original implementation.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SignInCardProps = {
  brand?: ReactNode;
  heading?: string;
  description?: string;
  onSubmit?: (values: { email: string; password: string }) => void;
  forgotPasswordHref?: string;
  signUpAction?: { label: string; href: string };
  error?: string;
  className?: string;
};

export function SignInCard({ brand, heading = "Sign in", description, onSubmit, forgotPasswordHref, signUpAction, error, className }: SignInCardProps) {
  const headingId = useId();
  const emailId = useId();
  const passwordId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ email: email.trim(), password });
  };
  const inputClass = "w-full rounded-lg border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm";
  return (
    <section aria-labelledby={headingId} className={cn("flex justify-center bg-background px-4 py-16 sm:px-6", className)}>
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-md sm:p-8">
        {brand ? <div className="mb-6">{brand}</div> : null}
        <h1 id={headingId} className="text-2xl font-semibold tracking-tight text-foreground">{heading}</h1>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
        {error ? (
          <p role="alert" className="mt-4 rounded-lg border border-destructive-border bg-destructive-subtle px-4 py-3 text-sm text-destructive">{error}</p>
        ) : null}
        <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor={emailId} className="text-sm font-medium text-foreground">Email address</label>
            <input id={emailId} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={cn(inputClass, "mt-2")} />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor={passwordId} className="text-sm font-medium text-foreground">Password</label>
              {forgotPasswordHref ? (
                <a href={forgotPasswordHref} className="text-sm text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Forgot password?</a>
              ) : null}
            </div>
            <div className="relative mt-2">
              <input id={passwordId} type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={cn(inputClass, "pr-12")} />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((v) => !v)}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                {showPassword ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
              </button>
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Sign in</button>
        </form>
        {signUpAction ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <a href={signUpAction.href} className="font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{signUpAction.label}</a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
export default SignInCard;

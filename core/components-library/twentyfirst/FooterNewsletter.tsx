// Clean-room pattern (21st.dev categories: Footers, Forms). Original implementation.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FooterNewsletterProps = {
  brand: ReactNode;
  heading: string;
  description?: string;
  links?: { label: string; href: string }[];
  legalLine: string;
  onSubscribe?: (email: string) => void;
  className?: string;
};

export function FooterNewsletter({ brand, heading, description, links = [], legalLine, onSubscribe, className }: FooterNewsletterProps) {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;
    onSubscribe?.(email.trim());
    setDone(true);
  };
  return (
    <footer className={cn("border-t border-border bg-background px-4 py-12 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            {brand}
            <h2 className="mt-6 text-xl font-semibold tracking-tight text-foreground">{heading}</h2>
            {description ? <p className="mt-2 max-w-md text-sm text-pretty text-muted-foreground">{description}</p> : null}
          </div>
          <div>
            {done ? (
              <p role="status" className="inline-flex items-center gap-2 rounded-lg border border-success-border bg-success-subtle px-4 py-3 text-sm font-medium text-success">
                <CheckCircle2 aria-hidden className="size-4" />You are on the list.
              </p>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
                <label htmlFor={inputId} className="sr-only">Email address</label>
                <input id={inputId} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
                  className="min-w-0 flex-1 rounded-lg border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm" />
                <button type="submit" className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Subscribe</button>
              </form>
            )}
            {links.length ? (
              <nav aria-label="Footer" className="mt-8">
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{link.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
        </div>
        <p className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">{legalLine}</p>
      </div>
    </footer>
  );
}
export default FooterNewsletter;

// Clean-room pattern (21st.dev category: Forms). Original implementation.
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ContactFormSectionProps = {
  heading: ReactNode;
  description?: string;
  contactDetails?: { email?: string; phone?: string; address?: string };
  onSubmit?: (values: { name: string; email: string; message: string }) => void;
  className?: string;
};

export function ContactFormSection({ heading, description, contactDetails, onSubmit, className }: ContactFormSectionProps) {
  const headingId = useId();
  const nameId = useId();
  const emailId = useId();
  const messageId = useId();
  const [done, setDone] = useState(false);
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.({ name: values.name.trim(), email: values.email.trim(), message: values.message.trim() });
    setDone(true);
  };
  const inputClass = "mt-2 w-full rounded-lg border border-input bg-card px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none md:text-sm";
  return (
    <section aria-labelledby={headingId} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2">
        <div>
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {description ? <p className="mt-4 text-base text-pretty text-muted-foreground">{description}</p> : null}
          {contactDetails ? (
            <ul className="mt-8 flex flex-col gap-4 text-sm text-foreground">
              {contactDetails.email ? (
                <li className="flex items-center gap-3"><Mail aria-hidden className="size-4 text-primary" />
                  <a href={`mailto:${contactDetails.email}`} className="underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{contactDetails.email}</a></li>
              ) : null}
              {contactDetails.phone ? (
                <li className="flex items-center gap-3"><Phone aria-hidden className="size-4 text-primary" />
                  <a href={`tel:${contactDetails.phone.replace(/[^+\d]/g, "")}`} className="underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{contactDetails.phone}</a></li>
              ) : null}
              {contactDetails.address ? (
                <li className="flex items-start gap-3"><MapPin aria-hidden className="mt-0.5 size-4 text-primary" /><span>{contactDetails.address}</span></li>
              ) : null}
            </ul>
          ) : null}
        </div>
        {done ? (
          <p role="status" className="flex h-fit items-center gap-2 rounded-xl border border-success-border bg-success-subtle px-5 py-4 text-sm font-medium text-success">
            <CheckCircle2 aria-hidden className="size-5" />Message sent. We reply within two business days.
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-xs">
            <div>
              <label htmlFor={nameId} className="text-sm font-medium text-foreground">Name</label>
              <input id={nameId} type="text" required autoComplete="name" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label htmlFor={emailId} className="text-sm font-medium text-foreground">Email address</label>
              <input id={emailId} type="email" required autoComplete="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@company.com" className={inputClass} />
            </div>
            <div>
              <label htmlFor={messageId} className="text-sm font-medium text-foreground">Message</label>
              <textarea id={messageId} required rows={5} value={values.message} onChange={(e) => setValues({ ...values, message: e.target.value })} className={inputClass} />
            </div>
            <button type="submit" className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Send message</button>
          </form>
        )}
      </div>
    </section>
  );
}
export default ContactFormSection;

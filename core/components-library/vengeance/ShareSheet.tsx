// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { Share2, Link2, Check, Mail, MessageCircle, X } from "lucide-react";
import { cn } from "../../../lib/utils";
export type ShareSheetProps = { url: string; title?: string; text?: string; label?: string; className?: string };
/** Animated share dialog: native share, copy-link with feedback, mail and message intents.
    Upstream also renders a QR code; that needs a QR encoder dependency, so it is omitted here. */
export function ShareSheet({ url, title = "Share", text = "", label = "Share", className }: ShareSheetProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (open) closeRef.current?.focus(); }, [open ]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setCopied(false); }
  };
  const native = async () => {
    if (navigator.share) { try { await navigator.share({ title, text, url }); } catch { /* user dismissed */ } }
    else copy();
  };
  const enc = encodeURIComponent;
  const actions = [
    { label: copied ? "Copied" : "Copy link", icon: copied ? Check : Link2, onClick: copy },
    { label: "Email", icon: Mail, href: `mailto:?subject=${enc(title)}&body=${enc(`${text} ${url}`.trim())}` },
    { label: "Message", icon: MessageCircle, href: `sms:?&body=${enc(`${text} ${url}`.trim())}` },
    { label: "More options", icon: Share2, onClick: native },
  ];
  return (
    <div className={cn("relative inline-block", className)}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="dialog" aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:transition-none">
        <Share2 aria-hidden className="h-4 w-4" /> {label}
      </button>
      {open ? (
        <div role="dialog" aria-label={title}
          className="absolute left-1/2 top-full z-40 mt-3 w-72 -translate-x-1/2 rounded-[var(--radius-card)] border border-border bg-popover p-5 text-popover-foreground shadow-lg motion-safe:animate-[v-sheet-in_260ms_cubic-bezier(0.22,1,0.36,1)]">
          <style>{`@keyframes v-sheet-in{from{opacity:0;transform:translate(-50%,10px) scale(0.97)}to{opacity:1;transform:translate(-50%,0) scale(1)}}`}</style>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold">{title}</p>
            <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close share dialog"
              className="rounded-full p-1 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-4 min-w-0 truncate rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">{url}</p>
          <div className="grid grid-cols-4 gap-2">
            {actions.map((a) => {
              const Icon = a.icon;
              const cls = "flex flex-col items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-card px-1 py-3 text-[11px] font-medium text-foreground outline-none transition-colors hover:border-primary-border hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring";
              return a.href
                ? <a key={a.label} href={a.href} className={cls}><Icon aria-hidden className="h-5 w-5 text-primary" />{a.label}</a>
                : <button key={a.label} type="button" onClick={a.onClick} className={cls}><Icon aria-hidden className="h-5 w-5 text-primary" />{a.label}</button>;
            })}
          </div>
          <p aria-live="polite" className="mt-3 h-4 text-center text-xs text-success">{copied ? "Link copied to clipboard" : ""}</p>
        </div>
      ) : null}
    </div>
  );
}
export default ShareSheet;

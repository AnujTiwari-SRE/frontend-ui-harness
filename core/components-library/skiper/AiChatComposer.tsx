import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Brain, Globe, Paperclip, Sparkles, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AiComposerVariant = "full" | "minimal" | "mentions" | "gradient" | "thinking";
export type AiChatComposerProps = {
  variant?: AiComposerVariant;
  modelLabel?: string;
  placeholder?: string;
  onSend?: (message: string, modes: { search: boolean; deep: boolean; attachments: string[] }) => void;
  className?: string;
};

type Message = { id: number; text: string };

const MENTION_SOURCES = ["docs", "web", "notes", "code"];

export function AiChatComposer({ variant = "full", modelLabel = "Assistant 1.0", placeholder = "Ask anything", onSend, className }: AiChatComposerProps) {
  const [value, setValue] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [search, setSearch] = useState(false);
  const [deep, setDeep] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const mentions = variant === "mentions" ? MENTION_SOURCES.filter((s) => value.toLowerCase().includes(`@${s}`)) : [];
  const mentionQuery = variant === "mentions" ? /@(\w*)$/.exec(value)?.[1] : undefined;

  useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }, [messages, thinking, reduce]);

  const send = () => {
    const text = value.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: Date.now(), text }]);
    onSend?.(text, { search, deep, attachments });
    setValue(""); setAttachments([]);
    if (variant === "thinking" || deep) { setThinking(true); window.setTimeout(() => setThinking(false), 2200); }
  };
  const submit = (e: FormEvent) => { e.preventDefault(); send(); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };
  const chip = (active: boolean) => cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-muted hover:text-foreground");

  return (
    <div className={cn("flex w-full max-w-2xl flex-col gap-4", className)}>
      <div ref={listRef} aria-live="polite" className="max-h-80 space-y-3 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.p key={m.id} initial={{ opacity: 0, y: reduce ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}
              className="ml-auto w-fit max-w-[85%] rounded-[var(--radius-card)] rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
              {m.text}
            </motion.p>
          ))}
        </AnimatePresence>
        {thinking && (
          <p className="flex w-fit items-center gap-2 rounded-[var(--radius-card)] rounded-bl-sm bg-muted px-4 py-2.5 text-sm text-muted-foreground" role="status">
            <Sparkles aria-hidden className="h-4 w-4 motion-safe:animate-pulse" />
            <span className="motion-safe:animate-pulse">Thinking deeply…</span>
          </p>
        )}
        {messages.length === 0 && !thinking && <p className="py-6 text-center text-sm text-muted-foreground">Start a conversation below.</p>}
      </div>

      <form onSubmit={submit} className={cn("relative rounded-[var(--radius-card)] border bg-card p-3", variant === "gradient" ? "border-transparent" : "border-border")}
        style={variant === "gradient"
          ? { background: "linear-gradient(var(--card), var(--card)) padding-box, linear-gradient(120deg, var(--chart-1), var(--chart-2), var(--chart-5)) border-box", boxShadow: "var(--shadow-md)" }
          : { boxShadow: "var(--shadow-md)" }}>
        {attachments.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2" aria-label="Attachments">
            {attachments.map((name) => (
              <li key={name} className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-foreground">
                <span className="min-w-0 max-w-36 truncate">{name}</span>
                <button type="button" aria-label={`Remove ${name}`} onClick={() => setAttachments((a) => a.filter((n) => n !== name))} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden className="h-3 w-3" /></button>
              </li>
            ))}
          </ul>
        )}
        {mentions.length > 0 && (
          <ul className="mb-2 flex flex-wrap gap-2" aria-label="Mentioned sources">
            {mentions.map((s) => <li key={s} className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">@{s}</li>)}
          </ul>
        )}
        <label htmlFor="ai-composer-input" className="sr-only">{placeholder}</label>
        <textarea id="ai-composer-input" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey} placeholder={placeholder} rows={2}
          className="w-full resize-none bg-transparent px-2 py-1 text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm" />
        {mentionQuery !== undefined && (
          <div className="absolute bottom-full left-3 z-20 mb-2 w-52 rounded-[var(--radius-card)] border border-border bg-popover p-1.5 text-popover-foreground" style={{ boxShadow: "var(--shadow-lg)" }} role="listbox" aria-label="Mention a source">
            {MENTION_SOURCES.filter((s) => s.startsWith(mentionQuery.toLowerCase())).map((s) => (
              <button key={s} type="button" role="option" aria-selected={false}
                onClick={() => setValue((v) => v.replace(/@\w*$/, `@${s} `))}
                className="flex w-full items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span aria-hidden className="font-medium text-primary">@{s}</span> source
              </button>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {variant !== "minimal" && (
            <>
              <input ref={fileRef} type="file" multiple className="sr-only" aria-label="Attach files"
                onChange={(e) => setAttachments((a) => [...a, ...Array.from(e.target.files ?? []).map((f) => f.name)])} />
              <button type="button" onClick={() => fileRef.current?.click()} aria-label="Attach files"
                className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Paperclip aria-hidden className="h-4 w-4" />
              </button>
              <button type="button" aria-pressed={search} onClick={() => setSearch((v) => !v)} className={chip(search)}><Globe aria-hidden className="h-3.5 w-3.5" />Search</button>
              <button type="button" aria-pressed={deep} onClick={() => setDeep((v) => !v)} className={chip(deep)}><Brain aria-hidden className="h-3.5 w-3.5" />Deep think</button>
              <span className="rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground">{modelLabel}</span>
            </>
          )}
          <button type="submit" disabled={!value.trim()} aria-label="Send message"
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[transform,opacity] hover:scale-105 disabled:opacity-40 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowUp aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
export default AiChatComposer;

// Clean-room pattern (21st.dev category: AI Chats). Original implementation.
import { Bot, User } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ChatMessage = { id: string; role: "user" | "assistant"; content: string; timeLabel?: string };
export type ChatMessageThreadProps = {
  messages: ChatMessage[];
  assistantName?: string;
  className?: string;
};

export function ChatMessageThread({ messages, assistantName = "Assistant", className }: ChatMessageThreadProps) {
  return (
    <div role="log" aria-label="Conversation" className={cn("flex flex-col gap-4", className)}>
      {messages.map((message) => {
        const isUser = message.role === "user";
        return (
          <article key={message.id} aria-label={isUser ? "You" : assistantName} className={cn("flex gap-3", isUser && "flex-row-reverse")}>
            <span aria-hidden className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border",
              isUser ? "border-primary-border bg-primary-subtle text-primary" : "border-border bg-surface text-muted-foreground")}>
              {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
            </span>
            <div className={cn("max-w-prose rounded-xl px-4 py-3 text-sm text-pretty",
              isUser ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground")}>
              <p>{message.content}</p>
              {message.timeLabel ? (
                <p className={cn("mt-2 text-xs", isUser ? "opacity-80" : "text-muted-foreground")}><time>{message.timeLabel}</time></p>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
export default ChatMessageThread;

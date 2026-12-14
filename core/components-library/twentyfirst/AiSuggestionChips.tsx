// Clean-room pattern (21st.dev category: AI Chats). Original implementation.
import { Sparkles } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AiSuggestionChipsProps = {
  label?: string;
  suggestions: string[];
  onSelect?: (suggestion: string) => void;
  className?: string;
};

export function AiSuggestionChips({ label = "Suggested prompts", suggestions, onSelect, className }: AiSuggestionChipsProps) {
  return (
    <div className={className}>
      <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <Sparkles aria-hidden className="size-3.5 text-primary" />{label}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button type="button" onClick={() => onSelect?.(suggestion)}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary-border hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
export default AiSuggestionChips;

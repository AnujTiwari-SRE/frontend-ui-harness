import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type WordRotateProps = { words: string[]; interval?: number; className?: string };
export function WordRotate({ words, interval = 2200, className }: WordRotateProps) {
  const [idx, setIdx] = useState(0);
  useEffect(() => { if (words.length < 2) return; const t = setInterval(() => setIdx((i) => (i + 1) % words.length), interval); return () => clearInterval(t); }, [words.length, interval]);
  if (!words.length) return null;
  return (
    <span className={cn("relative inline-flex overflow-hidden align-bottom", className)} aria-live="polite">
      <style>{`@keyframes word-roll { from { opacity: 0; transform: translateY(100%); } to { opacity: 1; transform: translateY(0); } } @media (prefers-reduced-motion: reduce) { .word-roll { animation: none !important; } }`}</style>
      <span className="invisible" aria-hidden="true">{words.reduce((a, b) => (a.length >= b.length ? a : b), "")}</span>
      <span key={idx} className="word-roll absolute left-0 top-0 text-primary" style={{ animation: "word-roll 380ms var(--ease-out) both" }}>{words[idx]}</span>
    </span>
  );
}
export default WordRotate;

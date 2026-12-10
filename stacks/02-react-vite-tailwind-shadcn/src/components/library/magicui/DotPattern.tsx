import { cn } from "../../../lib/utils";
export type DotPatternProps = { className?: string; gap?: number; glow?: boolean };
export function DotPattern({ className, gap = 20, glow = false }: DotPatternProps) {
  const id = "dot-pattern";
  return (
    <svg data-illustration className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden="true">
      <defs><pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.5" fill="var(--border-strong)" /></pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={glow ? 0.9 : 0.55} />
      {glow ? <circle cx="50%" cy="40%" r="3" fill="var(--primary)" /> : null}
    </svg>
  );
}
export default DotPattern;

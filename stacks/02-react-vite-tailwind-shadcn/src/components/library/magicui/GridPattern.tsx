import { cn } from "../../../lib/utils";
export type GridPatternProps = { className?: string; size?: number; highlighted?: [number, number][] };
export function GridPattern({ className, size = 36, highlighted = [[2, 1], [5, 3]] }: GridPatternProps) {
  const id = "grid-pattern";
  return (
    <svg data-illustration className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden="true">
      <defs><pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse"><path d={`M ${size} 0 L 0 0 0 ${size}`} fill="none" stroke="var(--border)" strokeWidth="1" /></pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {highlighted.map(([x, y], i) => (<rect key={i} x={x * size + 1} y={y * size + 1} width={size - 2} height={size - 2} fill="var(--primary-subtle)" stroke="var(--primary-border)" />))}
    </svg>
  );
}
export default GridPattern;

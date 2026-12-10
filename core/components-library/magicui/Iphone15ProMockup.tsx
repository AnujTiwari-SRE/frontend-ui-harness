import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type Iphone15ProMockupProps = { children?: ReactNode; className?: string };
export function Iphone15ProMockup({ children, className }: Iphone15ProMockupProps) {
  return (
    <div className={cn("relative mx-auto w-64 rounded-[2.6rem] border-4 border-border-strong bg-background p-2 shadow-lg", className)}>
      <div className="relative overflow-hidden rounded-[2.1rem] bg-background" style={{ aspectRatio: "9 / 19.5" }}>
        <div aria-hidden="true" className="absolute left-1/2 top-2 z-10 h-6 w-24 -translate-x-1/2 rounded-full bg-foreground" />
        {children}
      </div>
      <span aria-hidden="true" className="absolute -right-[6px] top-28 h-14 w-[3px] rounded bg-border-strong" />
      <span aria-hidden="true" className="absolute -left-[6px] top-24 h-8 w-[3px] rounded bg-border-strong" />
      <span aria-hidden="true" className="absolute -left-[6px] top-36 h-8 w-[3px] rounded bg-border-strong" />
    </div>
  );
}
export default Iphone15ProMockup;

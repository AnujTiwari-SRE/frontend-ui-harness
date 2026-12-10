import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AndroidMockupProps = { children?: ReactNode; className?: string };
export function AndroidMockup({ children, className }: AndroidMockupProps) {
  return (
    <div className={cn("relative mx-auto w-64 rounded-[2rem] border-4 border-border-strong bg-background p-2 shadow-lg", className)}>
      <div className="relative overflow-hidden rounded-[1.6rem] bg-background" style={{ aspectRatio: "9 / 19.5" }}>
        <div aria-hidden="true" className="absolute left-1/2 top-2.5 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full border border-border-strong bg-foreground" />
        {children}
      </div>
      <span aria-hidden="true" className="absolute -right-[6px] top-28 h-16 w-[3px] rounded bg-border-strong" />
    </div>
  );
}
export default AndroidMockup;

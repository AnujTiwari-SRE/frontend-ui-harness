import * as React from "react";

import { cn } from "../../lib/utils";

/* v17: density / radius props (token-driven); defaults unchanged. */
export interface InputProps extends React.ComponentProps<"input"> {
  density?: "compact" | "comfortable";
  radius?: "sharp" | "rounded" | "pill";
}
const inputDensityClasses = { compact: "h-8 px-2.5", comfortable: "h-11 px-4" } as const;
const inputRadiusClasses = {
  sharp: "rounded-none",
  rounded: "rounded-[var(--radius-control)]",
  pill: "rounded-full",
} as const;
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, density, radius, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          density && inputDensityClasses[density],
          radius && inputRadiusClasses[radius],
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };

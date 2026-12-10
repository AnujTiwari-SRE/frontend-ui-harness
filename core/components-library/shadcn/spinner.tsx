import * as React from "react";
import { Loader2 } from "lucide-react";

import { cn } from "../../lib/utils";

/* Spinner (v17 gap fill) — token-driven loading indicator; colour inherits
   currentColor so it adapts to any surface or palette. */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };

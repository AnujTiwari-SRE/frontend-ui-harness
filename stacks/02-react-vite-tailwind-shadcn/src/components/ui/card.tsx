import * as React from "react";

import { cn } from "../../lib/utils";

/* v17: Card gains variant / density / radius props driven by the
   --radius-card + --surface-blur tokens. Defaults are unchanged. */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "glass" | "editorial" | "hairline";
  density?: "compact" | "comfortable";
  radius?: "sharp" | "rounded" | "pill";
}
const cardVariantClasses: Record<NonNullable<CardProps["variant"]>, string> = {
  default: "",
  glass: "bg-card/60 backdrop-blur-[var(--surface-blur)]",
  editorial: "bg-foreground text-background",
  hairline: "border-border-strong shadow-none",
};
const cardDensityClasses: Record<NonNullable<CardProps["density"]>, string> = {
  compact: "[&>div]:p-4",
  comfortable: "[&>div]:p-8",
};
const cardRadiusClasses: Record<NonNullable<CardProps["radius"]>, string> = {
  sharp: "rounded-none",
  rounded: "rounded-[var(--radius-card)]",
  pill: "rounded-3xl",
};
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "default", density, radius, ...props }, ref) => (
    <div
      ref={ref}
      data-variant={variant}
      data-density={density}
      className={cn(
        "rounded-xl border bg-card text-card-foreground shadow",
        cardVariantClasses[variant],
        density && cardDensityClasses[density],
        radius && cardRadiusClasses[radius],
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("font-semibold leading-none tracking-tight", className)}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("text-sm text-muted-foreground", className)} {...props} />
  ),
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent };

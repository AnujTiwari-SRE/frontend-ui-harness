// Clean-room pattern (21st.dev category: Texts). Original implementation.
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type StaggerRevealHeadingProps = {
  text: string;
  as?: "h1" | "h2" | "p";
  className?: string;
};

export function StaggerRevealHeading({ text, as = "h2", className }: StaggerRevealHeadingProps) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");
  const Tag = as;
  if (reduceMotion) {
    return <Tag className={cn("text-4xl font-semibold tracking-tight text-balance text-foreground", className)}>{text}</Tag>;
  }
  return (
    <Tag aria-label={text} className={cn("text-4xl font-semibold tracking-tight text-balance text-foreground", className)}>
      {words.map((word, i) => (
        <motion.span key={`${word}-${i}`} aria-hidden initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45, delay: i * 0.06, ease: "easeOut" }}
          className="inline-block">
          {word}{i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </Tag>
  );
}
export default StaggerRevealHeading;

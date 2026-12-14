// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";
import { ProductCard, type Product } from "./ProductCard";

export type ProductGridProps = { heading: string; subcopy?: string; products: Product[]; featuredFirst?: boolean; headingId?: string; assumed?: boolean; className?: string };

/** Responsive product grid (1 col at 390px, never cramped 2-up). Optional featured first card. */
export function ProductGrid({ heading, subcopy, products, featuredFirst = false, headingId, assumed = false, className }: ProductGridProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "products" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {products.length === 0 ? (
          <p className="mt-8 rounded-[var(--radius-card)] border border-dashed border-border bg-surface p-6 text-muted-foreground">No products to show yet.</p>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => <ProductCard key={p.href + p.name} product={p} featured={featuredFirst && i === 0} />)}
          </div>
        )}
      </div>
    </section>
  );
}
export default ProductGrid;

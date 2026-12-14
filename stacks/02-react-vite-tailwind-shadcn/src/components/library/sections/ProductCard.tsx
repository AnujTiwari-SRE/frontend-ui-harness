// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type Product = { name: string; price: string; compareAtPrice?: string; href: string; image?: ReactNode; badge?: string; rating?: string; meta?: string };
export type ProductCardProps = { product: Product; featured?: boolean; assumed?: boolean; className?: string };

/** Single product card; featured variant spans wider with larger media. Price strings are caller-supplied. */
export function ProductCard({ product, featured = false, assumed = false, className }: ProductCardProps) {
  return (
    <article data-assumed={assumed ? "product" : undefined} className={cn("group overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-[var(--elevation-1)] transition-colors duration-[var(--duration-fast)] hover:border-border-strong motion-reduce:transition-none", featured && "sm:col-span-2", className)}>
      <a href={product.href} className="block rounded-[var(--radius-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className={cn("relative bg-surface", featured ? "aspect-[16/9]" : "aspect-[4/3]")}>
          {product.image}
          {product.badge ? <span className="absolute left-3 top-3 rounded-full border border-primary-border bg-primary-subtle px-2.5 py-1 text-xs font-semibold text-foreground">{product.badge}</span> : null}
          {assumed ? <span data-assumed-badge className="absolute right-3 top-3 rounded-full border border-warning-border bg-warning-subtle px-2.5 py-1 text-xs font-medium text-foreground">Sample content</span> : null}
        </div>
        <div className="p-5">
          <h3 className={cn("font-semibold", featured && "text-lg")}>{product.name}</h3>
          {product.meta ? <p className="pt-1 text-sm text-muted-foreground">{product.meta}</p> : null}
          <p className="flex flex-wrap items-baseline gap-2 pt-3">
            <span className="font-bold tabular-nums">{product.price}</span>
            {product.compareAtPrice ? <span className="text-sm tabular-nums text-muted-foreground line-through">{product.compareAtPrice}</span> : null}
            {product.rating ? <span className="text-sm text-muted-foreground">{product.rating}</span> : null}
          </p>
        </div>
      </a>
    </article>
  );
}
export default ProductCard;

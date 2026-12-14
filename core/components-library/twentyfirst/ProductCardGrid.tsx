// Clean-room pattern (21st.dev categories: Cards, Forms commerce patterns). Original implementation.
import { useId, type ReactNode } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ProductCardItem = {
  id: string;
  name: string;
  priceLabel: string;
  compareAtLabel?: string;
  href: string;
  image?: ReactNode;
  rating?: number;
  reviewCount?: number;
  badge?: string;
};
export type ProductCardGridProps = {
  heading: ReactNode;
  products: ProductCardItem[];
  onAddToCart?: (product: ProductCardItem) => void;
  assumed?: boolean;
  className?: string;
};

export function ProductCardGrid({ heading, products, onAddToCart, assumed = false, className }: ProductCardGridProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} data-assumed={assumed ? "products" : undefined}
      className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <li key={product.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-sm">
              <a href={product.href} className="relative block focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                {product.image ?? <span aria-hidden className="block aspect-square bg-muted" />}
                {product.badge ? (
                  <span className="absolute top-3 left-3 rounded-full border border-primary-border bg-primary-subtle px-2 py-0.5 text-xs font-medium text-primary">{product.badge}</span>
                ) : null}
              </a>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-sm font-medium text-pretty text-foreground">
                  <a href={product.href} className="rounded-md underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{product.name}</a>
                </h3>
                {product.rating ? (
                  <p aria-label={`Rated ${product.rating} out of 5`} className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                    <Star aria-hidden className="size-3.5 fill-current text-primary" />
                    <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                    {product.reviewCount ? <span className="tabular-nums">({product.reviewCount.toLocaleString()})</span> : null}
                  </p>
                ) : null}
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-base font-semibold text-foreground tabular-nums">{product.priceLabel}</span>
                  {product.compareAtLabel ? <span className="text-sm text-muted-foreground line-through tabular-nums">{product.compareAtLabel}</span> : null}
                </p>
                {onAddToCart ? (
                  <button type="button" onClick={() => onAddToCart(product)} aria-label={`Add ${product.name} to cart`}
                    className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    <ShoppingCart aria-hidden className="size-4" />Add to cart
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
        {assumed ? <p data-assumed-badge className="mt-6 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
      </div>
    </section>
  );
}
export default ProductCardGrid;

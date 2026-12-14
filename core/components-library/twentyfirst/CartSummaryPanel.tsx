// Clean-room pattern (21st.dev categories: Cards, Lists commerce patterns). Original implementation.
import { useId } from "react";
import { Lock, Minus, Plus, Trash2 } from "lucide-react";
import { cn } from "../../../lib/utils";

export type CartLineItem = { id: string; name: string; variantLabel?: string; priceLabel: string; quantity: number };
export type CartSummaryPanelProps = {
  items: CartLineItem[];
  subtotalLabel: string;
  shippingLabel?: string;
  totalLabel: string;
  checkoutAction: { label: string; href: string };
  onQuantityChange?: (id: string, quantity: number) => void;
  onRemove?: (id: string) => void;
  className?: string;
};

export function CartSummaryPanel({ items, subtotalLabel, shippingLabel, totalLabel, checkoutAction, onQuantityChange, onRemove, className }: CartSummaryPanelProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <h2 id={headingId} className="text-base font-medium text-foreground">Order summary</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Your cart is empty.</p>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="min-w-0 truncate text-sm font-medium text-foreground">{item.name}</p>
                {item.variantLabel ? <p className="text-xs text-muted-foreground">{item.variantLabel}</p> : null}
                {onQuantityChange ? (
                  <div className="mt-2 inline-flex items-center gap-1 rounded-lg border border-border">
                    <button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={item.quantity <= 1}
                      onClick={() => onQuantityChange(item.id, item.quantity - 1)}
                      className="p-1.5 text-foreground transition-colors hover:bg-accent disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                      <Minus aria-hidden className="size-3.5" />
                    </button>
                    <span aria-label={`Quantity ${item.quantity}`} className="min-w-6 text-center text-sm tabular-nums">{item.quantity}</span>
                    <button type="button" aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onQuantityChange(item.id, item.quantity + 1)}
                      className="p-1.5 text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                      <Plus aria-hidden className="size-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <p className="text-sm font-medium text-foreground tabular-nums">{item.priceLabel}</p>
                {onRemove ? (
                  <button type="button" aria-label={`Remove ${item.name} from cart`} onClick={() => onRemove(item.id)}
                    className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-4 flex flex-col gap-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="text-foreground tabular-nums">{subtotalLabel}</dd></div>
        {shippingLabel ? (
          <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="text-foreground tabular-nums">{shippingLabel}</dd></div>
        ) : null}
        <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
          <dt className="text-foreground">Total</dt><dd className="text-foreground tabular-nums">{totalLabel}</dd>
        </div>
      </dl>
      <a href={checkoutAction.href} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
        <Lock aria-hidden className="size-4" />{checkoutAction.label}
      </a>
    </section>
  );
}
export default CartSummaryPanel;

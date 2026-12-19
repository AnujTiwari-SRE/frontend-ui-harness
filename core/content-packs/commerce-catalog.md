# Content Pack — Commerce Catalog
> **v20.6:** this pack is a MENU, not a fixed recipe — delete/reorder sections per brief.composition; bento/pricing/FAQ are optional; frameless/hairline sections and component-less typographic sections are lawful; theme-null is fine when character is classified.

Surface class: `commerce` · Roll: `--surface commerce` (warm, light-leaning,
no Geist). Blueprint 11 is the layout contract.
Honesty contract: `core/references/prompt-repair-and-content-packs.md` §4.

## Who / primary action (defaults when the prompt is silent)

- Audience: shoppers comparing within a category — they scan price, image,
  and one differentiator, in that order.
- Primary action: **add to bag / buy**. Secondary: filter, compare, wishlist.
- Ask-worthy only when catalogue-vs-single-product changes the IA
  (default: catalogue with PDP). "Shop" with no products named = sample
  catalogue from this pack, badged, ledgered.

## Section recipe

1. **Header** — brand, search, category nav, bag with live count.
2. **Catalogue** — facet sidebar (category, price, availability) + sort +
   product grid. Results count is real arithmetic on the rendered items,
   never an invented "2,400 products".
3. **Product cards** — media (fixed aspect), brand micro-label, title,
   price + compare-at, ONE badge max. Ratings row only with real reviews
   (see Never invent); sample catalogues omit stars or badge the region.
4. **PDP** — gallery, variants, price, stock state, delivery/returns
   specifics (ledgered offers until confirmed), details accordion.
5. **Cart drawer** — line items, quantity steppers, subtotal, shipping
   progress (threshold is an offer claim — ledger it), checkout CTA.
6. **Trust row** — shipping/returns/payment specifics that are true or
   badged; no fake secure-checkout seals, no invented press mentions.

## Copy patterns

- Product title: "[Brand/line] [item] — [key attribute]". Specific beats
  evocative; the attribute is what gets compared.
- Price: `tabular-nums`, currency from the user's locale when known,
  compare-at only when a real prior price exists (a fake strikethrough
  discount is invented pricing — banned even badged, because it fabricates
  a *relationship* between prices; sample catalogues use single prices).
- Stock: "In stock" / "Only a few left" / "Sold out" — scarcity claims are
  proof claims; sample data uses plain availability, no countdown timers,
  no "12 people are viewing this".
- Empty filter state: name the filter that emptied it + one reset action.

## Sample-data shapes (stress the grid)

- Products: 9–12. Fields: `name` (one long, truncates cleanly), `brand`
  (3–5 distinct), `price` (wide realistic band for the category, uneven
  endings), `category`, `availability` (mostly in, 1–2 sold out, 1 low),
  `badge` (≤1 per card: "New" on 2 items max), media aspect fixed.
- Facets: counts computed from the sample set (they must agree with the
  grid — inconsistent counts are a quality tell).
- Cart sample: 2–3 items, one quantity >1, subtotal arithmetic exact.
- Currency/locale: match the user when known; otherwise state the assumed
  currency in the ledger (`category: "price"`).

## Proof without fabrication

- Delivery/returns/warranty specifics the owner can confirm (badged offers).
- Materials, sizing, care, origin specifics per product.
- Real review counts or no ratings UI. A sample catalogue with 4.8★ (212)
  on every card is the audit failure in miniature.

## Never invent (as real)

Prices, discounts/compare-at, ratings, review counts, sales counts
("1,000+ sold"), stock scarcity, delivery times, brand names of real
companies as if stocked, payment/security badges, "as seen in" press.
Sample catalogue: badged region, ledgered prices, single honest prices.

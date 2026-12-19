# Content Pack — Local Business / Shop
> **v20.6:** this pack is a MENU, not a fixed recipe — delete/reorder sections per brief.composition; bento/pricing/FAQ are optional; frameless/hairline sections and component-less typographic sections are lawful; theme-null is fine when character is classified.

Surface class: `local-business` · Roll: `roll-brief.mjs --surface local-business`
Honesty contract: `core/references/prompt-repair-and-content-packs.md` §4.
Everything sample in this pack renders inside a `data-assumed` region with
the badge, and every fact lands in `design-brief.json` `assumed[]`.

## Who / primary action (defaults when the prompt is silent)

- Audience: people nearby who can walk in, plus regulars checking hours or
  today's offer. Not "customers everywhere".
- Primary action: **call / visit** (visit-first). Secondary: browse the
  menu/catalogue, get directions. Online ordering only if the user said so
  (this is the one ask-worthy question for this surface: walk-in, online,
  or both — default both, visit-first).
- Personality defaults: warm, unhurried, neighbourhood. Voice/palette come
  from the surface-constrained roll, never Geist/spec-sheet registers.

## Section recipe (pick 5–7, in this order)

1. **Hero** — name, one-line offer, hours-today + call/visit CTA above the
   fold. Photo or token illustration of the actual trade, not stock smiles.
2. **Highlights** — 4–8 signature items/services with prices (badged sample
   until real). This is the section people came for; don't bury it.
3. **Story / craft** — who runs it, how the work is done, one specific
   detail (oven, sourcing, years at this address — only if known, else
   process specifics from §Proof).
4. **Full menu / services** — grouped list, prices right-aligned
   `tabular-nums`, dietary/variant notes.
5. **Visit** — address, hours table (today highlighted), phone, directions
   link. All badged sample until confirmed — wrong hours are the classic
   invented-fact harm.
6. **FAQ** — parking, pre-orders, bulk/custom orders, payment methods.
   Questions are safe to assume; answers that commit the business
   (delivery radius, minimums) go in `assumed[]` as `category: "offer"`.
7. **Footer** — name, hours summary, phone, small nav.

## Copy patterns (frames with slots — fill from the brief)

- Hero: "[Trade] on [street/area], [one concrete differentiator]."
  e.g. frame: "Baked at 5am, sold by noon — [area]'s morning bakery."
- Highlights heading: "What regulars come back for" (not "Our Products").
- Story: "[Name] started [trade] because [specific reason]. Everything is
  [process specific: milled in-house / cut to order / repaired on site]."
- Visit CTA: "Call to order" / "Get directions" — verbs a neighbour uses.
- Banned register: "premium experience", "passion for excellence",
  "your one-stop destination". If a sentence fits any shop, rewrite it.

## Sample-data shapes (stress the layout, label the sample)

- Items: 8–12 across 2–3 groups. Fields: `name` (2–5 words, include one
  long name), `note` (≤8 words, optional), `price` (local currency,
  realistic band for the trade — bakery ₹40–₹320, salon ₹299–₹1,499,
  repair ₹199–₹2,999; adjust currency to the user's locale if known),
  `tag` (optional: "weekend only", "eggless", "new").
- Hours: 7 rows, one closed day, one short day — never uniform 9–9.
- Name: an obviously-sample name is *worse* than a plausible one only if
  unbadged; with the badge, use a plausible trade name ("Sample" in the
  name itself is allowed but reads unfinished — badge + ledger is the
  mechanism, keep the name plausible).
- Include the empty/edge states: item sold out, closed-today banner.

## Proof without fabrication

- Process specifics (bake times, sourcing, tools, turnaround) instead of
  ratings. "Sourdough proofed 18 hours" is a claim the owner can confirm;
  record it in `assumed[]` until they do.
- Guarantees-to-confirm: "First consultation free", "No-fix-no-fee",
  "Pre-order by 8pm for morning pickup" — badged `category: "offer"`.
- A "reviews coming soon" slot or no reviews section. Never invented
  five-star quotes, never a fake Google rating, never "500+ happy
  customers" without a source.

## Never invent (as real)

Business name, address, phone, hours, prices, ratings/review counts,
testimonials, "since YYYY", awards, delivery promises. All of these may
appear only as badged sample content with ledger entries.

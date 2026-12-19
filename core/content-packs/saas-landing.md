# Content Pack — SaaS Landing
> **v20.6:** this pack is a MENU, not a fixed recipe — delete/reorder sections per brief.composition; bento/pricing/FAQ are optional; frameless/hairline sections and component-less typographic sections are lawful; theme-null is fine when character is classified.

Surface class: `landing` (devtools products: same pack, `--surface devtools`
for the roll) · Blueprint 03 is the layout contract.
Honesty contract: `core/references/prompt-repair-and-content-packs.md` §4.

## Who / primary action (defaults when the prompt is silent)

- Audience: one named role with one named pain ("ops leads closing the
  month", not "modern teams"). If the prompt names no audience, infer the
  narrowest plausible role from the product noun and record it as inferred.
- Primary action: **start free / start trial** (or join waitlist if
  pre-launch — ask-worthy only if launch state changes the whole page;
  default: trial). One primary CTA per view, repeated verbatim.
- Personality: from the brief's adjectives; "modern" in a prompt is not a
  personality — translate it (clean? fast? friendly? technical?) and record
  the translation as inferred.

## Section recipe (pick 6–8, in this order)

1. **Hero** — promise headline, mechanism subhead, one CTA + low-friction
   secondary (see it work / read docs), framed product mockup or live
   miniature. No proof strip of invented numbers (see §Proof).
2. **Mechanism** — how it works in 3 steps, each with a live preview
   (toggle, chart, copyable command), not icon cards.
3. **Bento features** — 4–6 cells, each text + interactive proof widget.
4. **Workflow / before-after** — the painful current process vs with the
   product, concrete nouns and times the user can confirm.
5. **Pricing** — 2–3 tiers, badged sample until real prices exist.
   Feature matrix rows are claims: ledger them.
6. **FAQ / objections** — migration, security, cancellation, support.
7. **Final CTA band** + footer with status slot (only if a real status
   source exists; a fake "all systems operational" pill is invented proof).

## Copy patterns (frames with slots)

- Headline: "[Outcome] for [role], without [pain]." /
  "[Painful task], done in [honest time unit]."
- Subhead: "[Product] [mechanism verb] [object] so [role] can [outcome].
  [One concrete detail]."
- CTA: verb + object ("Start reconciling", "Try the demo") — never
  "Get started today!" with nothing after it.
- Feature cell: micro-label (domain noun) → title (outcome) → one line
  (mechanism). If the line could describe a competitor, it fails.
- Banned register: unlock, seamless, elevate, supercharge, all-in-one,
  "built for modern teams" (lint slop list), purple-gradient hero.

## Sample-data shapes

- Product mockup data: 5–8 rows, realistic names/IDs/amounts with mixed
  statuses; one long name that truncates; `tabular-nums` everywhere.
- Pricing tiers: name, price (monthly + annual), 5–8 feature rows, one
  highlighted tier. Sample prices are `category: "price"` in the ledger —
  a plausible price presented as real is still invented.
- Metrics in mockups are *illustrative UI data* (badged at region level if
  they could be read as product claims; pure UI chrome inside a clearly
  framed mockup still gets a ledger entry when numbers imply scale).

## Proof without fabrication

- **Mechanism demo** is the proof: interactive preview, sample workspace,
  copyable CLI/API snippet, before/after of a real task shape.
- **Specifics**: integrations list (only ones that exist or are badged
  roadmap), security posture (only what's true), export/exit story.
- **Guarantees-to-confirm**: trial length, no-card, cancel-anytime —
  `category: "offer"`, badged until the user confirms.
- Logo wall, testimonial quotes, "10,000+ teams", uptime %, G2 stars:
  only with a real source. Otherwise omit the section — an absent logo
  wall reads as early, a fake one reads as dishonest.

## Never invent (as real)

Customer names/logos, testimonials, user counts, revenue/ops metrics,
uptime, awards, pricing, integration claims, compliance badges
(SOC 2 / GDPR / ISO), founding year, team size.

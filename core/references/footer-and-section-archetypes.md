# Footer & Landing-Section Archetypes (v19, Route-4 distilled)

Galleries such as footer.design, landdding.com, and recent.design are
**look-only inspiration**: browse them to calibrate taste, then build
from the archetypes below in the kit's own tokens and words. Never copy
a gallery entry's layout pixel-for-pixel, its copy, its palette as data,
or its screenshots into a project or this kit. Outbound links for
browsing: https://footer.design · https://landdding.com ·
https://recent.design

Component home: `core/components-library/sections/` (token-only,
props-driven, `data-assumed` badge slot on every component).

## 1. Footer archetypes

Pick ONE per site. The footer is the last impression and the sitemap of
last resort — its archetype should match the layout archetype (L1–L8)
and voice already rolled, not introduce a new personality.

| # | Archetype | Component | Reads as | Use when | Avoid when |
|---|---|---|---|---|---|
| F1 | Typographic giant-wordmark | `GiantWordmarkFooter` | confident, brand-led | short memorable name; portfolio, studio, consumer brand, L2/L6 | name is long, legal density is high, SEO sitemap needed |
| F2 | Small-type legal grid | `LegalGridFooter` | serious, complete | SaaS/devtool/commerce with deep sitemap + entity/legal copy | brand moment matters more than findability |
| F3 | Card grid | `CardGridFooter` | helpful, destination-led | 3–6 weighted destinations (docs, status, community, support) | deep sitemap; cards would duplicate header nav 1:1 |
| F4 | Mono / timestamp | `MonoTimestampFooter` | technical, alive | devtool, portfolio, L4/L6/L8; place + local time + version matter | consumer warmth needed; no real location/version to show |
| F5 | Atmospheric / illustrative | `AtmosphericFooter` | warm, finished | marketing close needs atmosphere without an image asset | content contrast would depend on the backdrop |
| F6 | Minimal single-bar | compose: `MonoTimestampFooter` without meta, or a hairline bar | quiet, editorial | one-page sites, L1/L4, reading surfaces | users need footer navigation to recover |
| F7 | Brutalist index | compose F1/F4 with L6 rails: oversized indices, square corners, mono labels | raw, poster-like | Expressive Modern / Swiss voices, cultural products | trust-critical (finance, health, legal) |
| F8 | Dark bold band | any footer on the dark token scope (`[data-theme="dark"]` wrapper) | cinematic close | L7 banding; light page needs a polarity ending | dark scope tokens are not contrast-checked for the palette |
| F9 | Animated / interactive | F1/F5 + motion recipe (marquee wordmark, magnetic back-to-top) | playful, showcase | Tier-2 motion, campaign pages | Tier 0/1, or animation would move legal links |
| F10 | Newsletter-led | `NewsletterSection` directly above F2/F6, or capture block inside F5 | list-building | content/media/community product where email is the conversion | capture already appears twice above; no real list behind it |

### Footer content checklist (every archetype)

- **Nav:** the destinations a lost visitor needs, grouped with labelled
  `<nav aria-label>` per column; do not repeat the header verbatim.
- **Legal:** privacy, terms, and any sector-required links; registered
  entity line where the jurisdiction expects it (F2 `entityLine`).
  Supplied facts only — never invent a registration number or address.
- **Social:** labelled links (icon + text or `aria-label`), real
  profiles only; an icon row pointing at dead profiles is worse than none.
- **Newsletter:** only with a working list behind it; state frequency
  and what arrives; privacy note beside the field, not buried.
- **Local time / place:** F4 only, and only when place is a real fact
  about the business; the ticking clock is `aria-hidden`.
- **Back-to-top:** on long pages (F1 ships it); respects reduced motion;
  never the only way back to navigation.
- **Copyright:** entity + year range as supplied; do not auto-claim a
  year the business did not exist in.
- **Landmark:** exactly one `contentinfo` (`<footer>` at page level);
  section-level footers inside articles do not replace it.

### Mobile treatment

- Columns stack 2-up, then 1-up; link targets stay ≥24px tall (F2 pads
  links for this) even though type stays small.
- F1 wordmark scales by viewport width and clips at the footer edge —
  check the name is still legible, not cropped into abstraction, at 375px.
- F3 cards go 1-up; the whole card is the target.
- F4 wraps into two mono lines; time and version must not orphan.
- Legal bar wraps above copyright if space is tight; never shrink legal
  text below 12px to force one line.

### Accessibility cautions

- Giant wordmark is decorative duplication: `aria-hidden`, brand already
  named in content. Never make the wordmark the only brand mention.
- Muted footer text still needs 4.5:1 — `--muted-foreground` is solved
  for this; do not fade links further with opacity.
- Atmospheric backdrops (F5) are `aria-hidden` and pointer-events-none;
  text contrast must pass on the flat token colour alone.
- Animated footers (F9): pause on hover/focus, stop under
  `prefers-reduced-motion`, and never animate position of legal links.
- Focus order follows visual order; back-to-top sits where it appears.

## 2. Landing-section archetypes by industry

Section order is an argument: claim → proof → mechanism → objection
handling → price → close. Industries differ in where proof must sit and
how much mechanism the visitor needs before believing the claim.

### SaaS
Hero (`HeroSplitProof` or `HeroProductStage`) → `LogoWallSection`
(real customers only) → `FeatureAlternatingRows` (≤3) →
`StatsBand` (sourced) → `TestimonialWall` → `PricingToggleSection` →
`PricingComparisonTable` (if tiers genuinely differ) →
`FaqAccordionSection` → `CtaBand` → F2 footer.
Proof placement: logos immediately under the hero; numbers after the
mechanism, never before it. Pricing before FAQ — price objections are
the FAQ's job to answer.

### Local business
Hero (`HeroSplitProof` with real photo, area served, phone CTA) →
services ledger → `StatsBand` only with real figures (years, jobs done)
→ `TestimonialWall` (real reviews, source-linked) → hours/location →
`FaqAccordionSection` (parking, booking, payment) → `CtaBand` (call /
book) → F4 or F6 footer with address + hours.
Proof placement: proximity and recency beat scale — neighbourhood,
response time, named owner (`TeamGridSection` with real people).
Never invent ratings, review counts, or "trusted by" claims.

### Portfolio
`HeroCenteredStatement` or L4 identity rail → selected work (ledger or
gallery) → services/capabilities → `TestimonialWall` (1–3 strong, named)
→ `TeamGridSection` or about → `NewsletterSection` only if publishing →
F1 or F4 footer.
Proof placement: the work IS the proof; testimonials support, never
lead. Process sections only when clients buy process (agencies).

### Commerce
Hero (`HeroProductStage` with the product, price visible) → benefits
rows → `TestimonialWall` / reviews → comparison vs alternatives
(`PricingComparisonTable` pattern, honest rows only) →
`FaqAccordionSection` (shipping, returns, warranty) → `CtaBand` →
F2 footer with entity + returns links.
Proof placement: price and delivery terms above the fold or one scroll
away; hiding price until checkout reads as a trap. Guarantees stated
exactly as honoured.

### Devtool
Hero (`HeroProductStage` with real terminal/product, install command
copyable) → `LogoWallSection` or usage proof → mechanism rows
(`FeatureAlternatingRows` with code/diagrams) → `StatsBand` (benchmarks
with methodology source) → pricing (`PricingToggleSection`, free tier
honest) → `FaqAccordionSection` (licence, self-host, security) →
`CtaBand` → F2/F4 footer with docs/status/changelog cards (F3).
Proof placement: runnable proof first (install, demo, repo), logos
second. Geist voice only here and technical SaaS, never a default.

### Cross-industry rules

- One primary CTA per section; the same action worded the same way
  page-wide.
- Proof sections (`LogoWallSection`, `StatsBand`, `TestimonialWall`,
  `TeamGridSection`) take real content or `assumed` + badge — there is
  no third state. Neutral slots, never real company names as filler.
- Do not stack two proof sections back-to-back without mechanism
  between them; claim–proof–claim–proof reads as shouting.
- FAQ answers the objections the price/CTA just raised; generic FAQs
  belong on a support page.
- The closer (`CtaBand`) repeats the hero's promise in fewer words,
  not a new offer.

## 3. Taste-calibration workflow (reference mode)

Use when the user points at gallery sites or says "make it feel like X":

1. **Pick 2–3 references maximum**, from different archetypes (e.g. one
   F1, one F4) — more references average out into mush.
2. **State what to take, in writing, before building:** one line each
   for structure ("giant wordmark close"), rhythm ("dense small-type
   columns"), and restraint ("one accent, hairlines only"). Also state
   what NOT to take (their palette, copy, imagery, exact layout).
3. **Map to kit vocabulary:** name the archetype (F1–F10, L1–L8), voice,
   and section components that realise the take. If no archetype fits,
   say so and propose the nearest — do not clone the reference.
4. **Roll still governs:** reference mode informs the brief; palette and
   voice come from the roll/brand extraction, not from the reference's
   colours. Record references + takes in `design-brief.json`.
5. **Verify against the take, not the screenshot:** at Stage 5, check
   the built footer/sections against the three written lines. Resemblance
   to the reference beyond the stated take is a defect, not a success.

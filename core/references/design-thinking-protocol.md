# Design Thinking Protocol — concept, skin, and trust

The cognitive layer of the harness. Tokens and components decide how a screen looks; this protocol decides what the screen *is*. Read it before architecting any new surface (Stage 1–3 of the workflow in `core/AGENTS.md`).

## Concept vs. skin decoupling (the 3-axis rule)

Every screen is a product of three independent axes. Change one without touching the others; never ship "one template with swapped colours."

- **Axis A — Concept blueprint.** The job of the surface: user goal, the one primary CTA, section sequence, specialized form fields, Schema.org `@type`, copy voice. Examples: emergency-trade (Call + Callback form, `LocalBusiness`), clinic-healthcare (Treatments + appointment slot, `MedicalClinic`), salon-wellness (service menu + booking, `HealthAndBeautyBusiness`), SaaS workspace (table + inspector, `WebApplication`).
- **Axis B — Aesthetic preset.** The skin: OKLCH neutral undertone matched to the brand hue, display/body/mono font pairing, concentric radii, intentional light/dark polarity. Examples: clean-local (emerald-tinted neutrals), bold-trade (dark charcoal + amber), classic-trust (warm stone + serif display).
- **Axis C — Data density.** The adaptation contract for rich, sparse (1 item) and empty (0 items / 0 photos) data — exact rules live in `layout-and-craft-heuristics.md`.

A plumber and a clinic can share a preset; two plumbers can run different concepts. What they can never share is a *persona*: marketing copy on a workspace, workspace jargon on a customer site, or a third voice leaking in from the tooling that built it.

## Surface classification (Stage 1 — before any styling)

| Surface | Visitor's first-5-seconds question | Layout consequences |
|---|---|---|
| Marketing / conversion | "Why isn't this just another generic tool?" | Proof over adjectives: live product visuals, numbers, comparisons; one CTA funnel |
| Authenticated workspace | "How fast can I work through this list?" | Density, keyboard flow (j/k, /, ⌘K), split-view inspector, functional motion only |
| End-customer / client site | "Can I trust them, and how do I reach them now?" | Zero SaaS chrome or jargon, locality + hours + one-tap call/book, phone-first |

Mixing surfaces is the #1 reason generated products feel amateur. Classify first; the blueprint library route (page blueprint 01–12) follows from the class.

## OKLCH undertone & 90/8/2 math

- Pure `#FFFFFF` / `#000000` read sterile. Every neutral layer (`--background`, `--surface`, `--card`, `--elevated`) carries a tiny chroma (**0.004–0.012**) at the primary brand's hue angle — the surface feels tinted by the brand without ever looking coloured.
- Separate layers by **lightness steps + 1px hairline borders** (`--border`, `--border-strong`), not drop shadows. Shadows are for elevation (menus, dialogs), never for routine card separation.
- **90 / 8 / 2:** ~90% neutral surfaces, ~8% subtle tints and borders, ~2% solid `--primary` — confined to the single primary CTA per viewport, the active nav/tab indicator, and focus rings. A solid status-coloured card flood spends the 2% budget on noise; status callouts use `--*-subtle` background + `--*-border`, with solid fills reserved for badges ≤ 28px.

## Optical typography & concentric radii

Type tightens as it grows and opens as it shrinks — set it mechanically:

| Role | Size | Tracking | Leading |
|---|---|---|---|
| Display H1 | clamp(2rem, 5vw, 3.25rem) | −0.03em | 1.08 |
| H2 | 16–18px (always > body) | −0.02em | 1.18 |
| Body | 14–16px | 0 | 1.55 |
| Micro-label / kicker | 11px uppercase | +0.06em | 1.3 |

Headings get `text-wrap: balance`. Every number — metric, phone, rating, price — renders in `tabular-nums` so columns and counters never jitter.

Radii step concentrically from one centre: **outer frame 16px → inner card 10px → badge/control 6px** (adjust the trio per preset, keep the stepping). Mismatched radii are the fastest tell of an assembled-by-accident UI.

## Voice, grounding & trust discipline

- **No leakage.** Internal developer, agency, or scraper phrasing never reaches a customer surface. "had no website until now", "the profile is claimed by the owner", "is a electricians business" — if a sentence describes the *pipeline* instead of the *business*, it is deleted.
- **Weak metrics stay quiet.** Never showcase a rating callout when `rating < 4.0` or `reviewCount < 10`; show the number plainly in context or omit the callout entirely. A 3.5★ badge is an anti-selling point wearing a selling point's clothes.
- **Nothing fabricated.** No invented testimonials, logos, prices, awards, or stats. Demo or preview content is disclosed cleanly and unobtrusively — never disguised as real proof.
- **Domain-authentic visuals.** With no real photography, use token-coloured inline SVG schematics (panel diagrams, map pins, rank grids) drawn with `var(--surface)`, `var(--card)`, `var(--border)`, `var(--primary)` — they obey light/dark automatically and tell the domain story. Raw coloured rectangles and broken `<img>` tags are banned.

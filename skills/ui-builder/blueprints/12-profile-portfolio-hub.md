# Blueprint 12: Developer Portfolio, Profile & Project Showcase

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "portfolio", "profile page", "personal site", "showcase", "about me page", "developer homepage".
- Pairs with Baseline 00 (always), plus 24 (bento project grid), 26 (theme), 30 (status/presence elements).

## 2. Default Theme, Surface Ladder & Color Allocation
- Either mode is acceptable; pick by the person's field (dark for systems/infra, light for design/editorial) and keep ONE mode excellent rather than both mediocre — the ThemeToggle still ships.
- Surfaces per Baseline ladder; project cards on `--card`, stack chips neutral `bg-surface border-border`, metric figures in `--foreground` with muted labels.
- Primary is rationed to: availability StatusWidget dot + label accent, primary CTA (Copy email / Resume), active nav link.

## 3. Typography, Hierarchy & Concentric Geometry
- Display name: `text-3xl` display font `font-semibold tracking-[-0.025em]`; role line `text-base text-muted-foreground`.
- Engineering metrics are the typographic heroes inside cards: 20px–24px `font-semibold tabular-nums`.
- Stack chips are `font-mono text-xs`; date ranges `tabular-nums text-sm text-muted-foreground`.
- Concentric: avatar `rounded-2xl`; project cards `rounded-2xl` with inner preview wells `rounded-xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Frame: `max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12`.
- Minimal sticky top bar: monogram BrandMark, 3–4 section links, Cmd+K jump trigger, ThemeToggle.
- Sections in order: Hero header → Bento project grid → Experience timeline → Stack matrix → Contact band.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Hero: `size-16 rounded-2xl border` avatar/monogram + name + 1-line role/specialty + live StatusWidget ("Available for SRE & Systems roles") + action row (Copy email with CopyButton, GitHub/GitLab/LinkedIn/Resume icon-label buttons).
- Project cards (bento, `md:col-span-4` featured / `md:col-span-3` standard): title, one concrete problem→result sentence, ONE hard metric in `tabular-nums` ("2.75M ops/sec", "36 ns p50"), mono stack chips, Live + Source links.
- Experience timeline: `md:grid-cols-[140px_1fr]` rows — date range left (tabular), role + company + 2–3 outcome bullets right, hairline separators.
- Stack matrix: grouped chip clusters (Systems, Infrastructure, Frontend, Data) with group micro-labels — chips only, no percentage bars.
- Contact band: `rounded-2xl border bg-surface p-8` with a direct email CTA + response-time microcopy.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Cmd+K jumps between sections (Blueprint 14 with section actions).
- Copy email uses the CopyButton contract (Copy → Check, 1500ms); all social buttons are real links with labels, not icon-only mysteries.
- Card hover: `hover:border-border-strong` + preview well image scale 1.02 (transform only); links have visible focus rings.
- Reduced motion: no parallax or scroll reveals; content is visible at load.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: real projects with real metrics — if the person's data is unknown, use clearly plausible engineering work, never buzzword filler.
- Loading: the page is static; avatar/monogram is a token initial tile so there is no broken-image state.
- Empty: a section with no entries yet (talks, writing) is omitted entirely rather than shown empty.
- Error: the contact form (if present) follows Blueprint 18 inline errors with a mailto fallback link.
- Mobile: bento stacks, timeline goes single-column with dates above roles, top bar condenses to monogram + toggle + menu.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER fake "90% React" skill bars → ALWAYS grouped stack chips.
- NEVER buzzword fluff ("passionate ninja rockstar") → ALWAYS concrete outcomes and metrics.
- NEVER neon particle backgrounds → ALWAYS calm token surfaces that keep text legible.
- NEVER metrics in proportional figures → ALWAYS `tabular-nums`.
- NEVER icon-only social links → ALWAYS icon + label buttons.
- Verified by: lint-ui PASS (anti-slop copy scan covers buzzword filler in spirit — human review confirms); verify.mjs contrast + overflow PASS.
- NEVER a portfolio with lorem-ipsum project descriptions → ALWAYS concrete problem/result sentences with one hard metric each.
- NEVER autoplay media or carousel heroes → ALWAYS a static, legible first viewport.
- Cross-references: bento anatomy in Blueprint 24, theme in 26, status widget in 30, palette in 14.
- Delivery check: print the page (or print preview); the layout must remain readable without the dark background.
- Delivery check: every project card must answer what it is, what it achieved, and what it is built with, in under 10 seconds of scanning.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

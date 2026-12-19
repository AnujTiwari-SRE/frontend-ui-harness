# Blueprint 00: Master Visual Craft Baseline (Universal Foundation)

## 1. Scope & Auto-Trigger Conditions
- Activates on EVERY UI request: any page, dashboard, component, refactor, or polish task, in every stack (HTML/CSS/JS, React, Next.js, TanStack Start, Vue, Svelte, Angular, Astro).
- This is the physics layer. Page blueprints (01–12) and component blueprints (13–32) inherit everything here and may only add detail, never relax it.
- **v20.6 composition scope:** the app/workspace defaults below (card anatomy, 16–18px H2, display ≤52px, `space-y-6`) govern app surfaces. Marketing/editorial/commerce/portfolio/devtools-landing surfaces follow the brief's committed `composition` (mode + section_map framing/family/align/width/type/padding): ≥50% frameless/hairline sections, boxed ≤1/3, card-grid+bento ≤1, no consecutive identical rhythm, hero ≥56px at 1440 (`--text-display-xl/lg`), section H2 ≥32px with ≥2 sizes (`--text-h2-marketing*`). Frameless editorial is lawful composition, not a blueprint violation; separation is chosen per section_map from none (type+whitespace) / hairline / tint-band / boxed / stage.
- Pairs with: exactly one page blueprint (01–12) plus 1–3 component blueprints (13–32), selected via `ROUTER.md`.
- Override path: only an explicit user instruction naming the exact detail (a color, a font, a spacing value) replaces the matching rule here; everything else still applies.

## 2. Default Theme, Surface Ladder & Color Allocation
- Default preset: `precision-slate` (cool slate hue 255) unless the domain maps to another preset in Blueprint 26. Default mode: dark for ops/devtool/SRE surfaces, light for business, commerce, and editorial surfaces.
- Dark ladder (anti-chalky law — background lightness NEVER ≥ 0.18, borders NEVER ≥ 0.35):
  - `--background: oklch(0.125 0.012 255)` — page canvas.
  - `--surface: oklch(0.155 0.014 255)` — sidebars, inspector rails, table headers, code panes.
  - `--card: oklch(0.185 0.015 255)` — primary elevated cards.
  - `--elevated: oklch(0.225 0.016 255)` — popovers, active rows, hover states, inputs.
  - `--border: oklch(0.265 0.015 255)` — crisp hairlines only.
  - `--border-strong: oklch(0.34 0.018 255)` — hover borders, active dividers.
  - `--foreground: oklch(0.955 0.006 250)`; `--muted-foreground: oklch(0.67 0.014 252)`; `--primary: oklch(0.66 0.17 255)`; `--primary-foreground: oklch(0.99 0 0)`.
  - Dark card shadow: `box-shadow: inset 0 1px 0 0 oklch(1 0 0 / 0.06), 0 1px 2px oklch(0 0 0 / 0.35)` — the specular top edge is mandatory on `bg-card` surfaces.
- Light ladder:
  - `--background: oklch(0.985 0.003 250)`; `--surface: oklch(0.965 0.004 250)`; `--card: oklch(1 0 0)`; `--elevated: oklch(0.975 0.004 250)`.
  - `--border: oklch(0.90 0.006 250)`; `--border-strong: oklch(0.82 0.008 250)`; `--foreground: oklch(0.16 0.012 255)`; `--muted-foreground: oklch(0.47 0.015 252)`; `--primary: oklch(0.54 0.19 258)`; `--primary-foreground: oklch(0.99 0 0)`.
  - Light card shadow: `0 1px 2px oklch(0 0 0 / 0.04), 0 4px 12px oklch(0 0 0 / 0.03)`.
- 90 / 8 / 2 budget: 90% neutral ladder, 8% hairlines + tinted status surfaces, 2% primary (one primary CTA per view, active nav/tab indicator, focus rings).
- Status surfaces are ALWAYS tint pairs: `--warning-subtle` / `--success-subtle` / `--destructive-subtle` / `--info-subtle` background + matching `--*-border` + 3px left accent bar + readable `--foreground` text. NEVER a solid `bg-warning`, `bg-destructive`, or `bg-success` flood on any card, row, or banner.
- NEVER paint decorative primary/orange vertical bars next to ordinary section headings; the 3px accent bar belongs to AlertSurface only (Blueprint 21).

## 3. Typography, Hierarchy & Concentric Geometry
- Font roles: `Plus Jakarta Sans` (or `Geist` under vercel-mono / linear-indigo) for display and headings; `Inter` for UI body with `font-feature-settings: "cv02", "cv03", "cv04", "cv11"` and `-webkit-font-smoothing: antialiased`; `JetBrains Mono` for IDs, timestamps, latencies, code, and chips. Generic system Arial / system-ui as the visible UI font is banned.
- Hero Display (app): `clamp(2rem, 3.5vw + 1rem, 3.25rem)`. Hero Display (marketing/editorial, v20.6): `--text-display-xl: clamp(3.5rem, 8vw, 7.5rem)` or `--text-display-lg`, ≥56px at 1440 and ≥40px at 390, `tracking-[-0.03em]`, `leading-[1.02]`, `text-wrap: balance`. L2 monumental type is lawful on marketing.
- Page H1: `clamp(1.375rem, 1.5vw + 0.875rem, 1.875rem)`, `font-semibold`, `tracking-[-0.02em]`, `leading-[1.15]`.
- Section H2 (app): `1rem`–`1.125rem` (16px–18px). Section H2 (marketing, v20.6): `--text-h2-marketing` ≥32px, ≥2 distinct H2 sizes per page. NEVER 14px; an h2 must always read larger than body text.
- Card Title H3: `0.9375rem` (15px), `font-semibold`, `tracking-[-0.01em]`, `leading-snug`.
- Body: `0.875rem` (14px) `leading-relaxed` (1.55); editorial body `1rem` `leading-[1.65]` `max-w-prose`.
- Micro-labels / eyebrows / table headers: `11px`, `font-medium`, `uppercase`, `tracking-[0.06em]`, `text-muted-foreground`.
- `font-variant-numeric: tabular-nums` on EVERY metric, count, latency, currency value, delta, and timestamp — no exceptions.
- Weights: `font-medium` (500) and `font-semibold` (600) carry the UI; `font-bold` (700) / `font-extrabold` (800) are banned on standard UI controls and headings outside marketing heroes.
- Concentric geometry: outer `rounded-xl` (12px) + `p-1.5` (6px) → inner `rounded-lg` (8px); outer `rounded-2xl` (16px) + `p-2` (8px) → inner `rounded-xl` (12px). Nested corners always step down, never match.
- Icons: Lucide only, `size-4 stroke-[1.75] shrink-0` beside `text-sm`, `size-3.5 stroke-[1.75] shrink-0` beside `text-xs`. Zero emoji as UI icons.
- Every `truncate` or `line-clamp-*` inside a flex container MUST include `min-w-0` on the flex child.

## 4. Exact Layout Architecture & Spatial Rhythm
- Page padding floor: `p-4 sm:p-6 lg:p-8`. Section vertical rhythm: `space-y-6` (24px). Card padding: `p-5` (20px) standard, `p-4` absolute minimum on compact KPI tiles. Grid gaps: `gap-4` (16px) minimum, `gap-6` between major regions.
- Form rhythm: field groups `space-y-4`, label-to-control `space-y-1.5`, button clusters `gap-2`.
- Shells use `min-h-dvh` / `h-dvh` (never `100vh`); split workspaces use `h-[calc(100dvh-3.5rem)]` under an `h-14` header with independent `overflow-y-auto` panes and `min-h-0` flex children.
- Sticky composers and bottom bars are `shrink-0` siblings of the scroll region — never children of it — with `pb-[max(1rem,env(safe-area-inset-bottom))]`.
- Content max-widths: app shells full-bleed with padded canvas; prose `max-w-prose` (65ch); marketing `max-w-6xl`; docs `max-w-[90rem]` with a `max-w-3xl` reading column.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Cards (one separation option, chosen per composition section_map — not the marketing default): `rounded-xl border border-border bg-card` + the mode-correct shadow from Section 2; headers separate title (H3 spec) from muted 13px description; footers sit on `border-t bg-surface/60` when present.
- Buttons: primary `bg-primary text-primary-foreground h-10 md:h-9 px-4 rounded-lg text-sm font-medium`; secondary `btn-outline` on `border-border bg-card`; ghost for tertiary. One primary per view.
- Badges/pills: `rounded-full px-2.5 py-0.5 text-xs font-medium border` with tint pairs for status, neutral `bg-surface border-border text-muted-foreground` for metadata. Counts inside pills are `tabular-nums`.
- Inputs: `h-10 md:h-9 rounded-lg border border-input bg-background px-3 text-base md:text-sm`; labels `text-sm font-medium`; helpers `text-xs text-muted-foreground`.
- Dividers are 1px `border-border` hairlines. Skeletons use `bg-muted animate-pulse rounded-md motion-reduce:animate-none` matched to final geometry.
- Data formatting: relative times for feeds ("12m ago"), absolute mono timestamps for audit contexts, currency with `tabular-nums` and explicit code or symbol, IDs in `font-mono text-xs` with a CopyButton.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Transitions: `150ms cubic-bezier(0.2, 0, 0, 1)` on `color`, `background-color`, `border-color`, `transform`, `opacity` ONLY. `transition-all` is banned everywhere.
- Tactile press: `active:scale-[0.99]` on cards and large buttons; unified focus ring `focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0` (or the starter's ring token pair).
- Every interactive element has hover, `focus-visible`, and `active` states; icon-only buttons carry `aria-label`; custom widgets implement their blueprint's WAI-ARIA pattern (listbox, dialog, tablist, menu) with full keyboard support.
- Global keys where a shell exists: `Cmd+K` / `Ctrl+K` opens the command palette; `Escape` closes the topmost overlay and restores focus to its trigger.
- `@media (prefers-reduced-motion: reduce)`: durations clamp to `0.01ms`, pulse animations stop, smooth scrolling disables.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Every screen and component ships 5 states on the first pass: (1) Live with domain-authentic populated data, (2) Hover/Focus/Active/Disabled, (3) Loading skeleton matched to final geometry (CLS < 0.05), (4) Empty with the 3-part pattern (icon disc + concrete explanation + one recovery CTA), (5) Error as a tinted surface with a Retry action.
- Copy is domain-authentic: real service names, real metric shapes, real people/roles for the product being built. Banned filler: Lorem ipsum, John Doe, Jane Doe, Acme Inc, Acme Corp, test@example.com, generic "Submit" / "Click here" labels.
- Mobile (< 768px): all form controls render `text-base` (16px) to prevent iOS zoom; touch targets ≥ 40px tall with ≥ 8px separation; toolbars wrap with `flex-wrap gap-2`; tables sit in `overflow-x-auto` shells or shed columns via `hidden md:table-cell`; zero horizontal page overflow.
- Un-tokenized gradients (purple-to-cyan and friends) are banned; chart series use `var(--chart-1..5)` only.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER chalky dark canvas (background L ≥ 0.18) → ALWAYS the Section 2 ladder (L = 0.125).
- NEVER loud dark borders (L ≥ 0.35) → ALWAYS `--border` at L 0.265, `--border-strong` at L 0.34.
- NEVER solid status floods → ALWAYS subtle tint + border + 3px accent bar.
- NEVER raw `<select>` in a visual UI → ALWAYS the Blueprint 13 ARIA listbox.
- NEVER 14px section headings → ALWAYS H2 at 16px–18px semibold (app) / ≥32px marketing.
- NEVER proportional figures in data → ALWAYS `tabular-nums`.
- NEVER `transition-all`, layout-property keyframes, or `100vh` → ALWAYS the Section 6 motion contract and `dvh` units.
- Verified by: lint-ui raw-select / solid-status / raw-palette rules; verify.mjs dark-canvas lightness gate (fail if body L > 0.165 in dark mode), heading-hierarchy gate (fail if the largest h2 ≤ body font size), contrast, overflow, and CLS audits.
- NEVER a component that only works in one theme → ALWAYS design and check both ladders for every surface, tint, and chart.
- NEVER placeholder data in a delivered screen → ALWAYS domain-authentic names, metrics, and states that a real user of the product would recognize.
- NEVER spacing below the Section 4 floors to "fit more in" → ALWAYS scroll, paginate, or shed columns instead of cramping.
- NEVER a focus state that depends on color alone → ALWAYS the ring plus a shape/position cue (underline, outline offset, or indicator bar).
- NEVER text over imagery without a token scrim → ALWAYS `bg-background/80` or a solid surface behind prose.
- NEVER mixed icon sets or stroke widths → ALWAYS Lucide at the Section 3 sizes and 1.75 stroke.
- NEVER a second primary CTA competing in the same view → ALWAYS demote the runner-up to outline or ghost.
- NEVER shipping a screen whose longest realistic string was not tried → ALWAYS test max-length names, IDs, and titles before delivery.
- NEVER an interactive element smaller than its hit area on touch → ALWAYS pad to the 40px floor even when the glyph is 16px.
- NEVER placeholder or starter head metadata in a shipped page (wrong-brand title, example.com canonical, missing description) → ALWAYS the real product title, description, canonical and OG set (ui-seo contract; lint seo-* rules and verify.mjs seo gates enforce it).
- NEVER a layout that only works with curated demo data → ALWAYS the worst-data pass: 0 photos/items, 1 item, longest realistic strings (core/references/layout-and-craft-heuristics.md owns the exact fallbacks; verify.mjs geometric gates check for voids and broken media).
- NEVER pipeline, agency, or scraper voice in customer-facing copy ("had no website until now", "profile claimed by the owner") and NEVER a showcased rating below 4.0 or from fewer than 10 reviews → ALWAYS the business's own voice and quiet weak metrics (core/references/design-thinking-protocol.md).
- NEVER the same (layout archetype, hue family, typographic voice) tuple as any of the last 3 builds in memory/generation-history.json → ALWAYS choose from the diversity matrix (core/references/layout-and-diversity-matrix.md) and log the build at Stage 6.
- NEVER an unrequested purple/violet gradient — the default AI tell → ALWAYS a curated palette or a bespoke seed-hue derivation; purple appears only when the user asks for it by name.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.

## Responsiveness + theme (v20.6.1 default law)
- Binary theme toggle visible in the shell/header on every build:
  system preference first load, explicit choice persisted, pre-paint
  script, aria-pressed, AA tokens both themes. Brief
  `theme{mode,default_theme,rationale}`; `single-explicit`+rationale
  is the only opt-out. NEVER a missing toggle → ALWAYS ship it.
- Responsive matrix 320/390/768/1024/1440/2560: zero horizontal
  overflow, fluid clamp type/spacing, mobile nav pattern, touch
  ≥44px, no hover-only content, parallax/pinning reduced-or-off on
  small/touch + reduced-motion, tables scroll-or-stack, toggle
  reachable at 320/390. Brief `responsive{...}`; gates
  check-responsive (lint) + verify report.responsive.
- Palette from scored candidates (`palette_decision`), never a
  hand-picked single palette.

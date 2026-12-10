# Craft Precision & Elevation (v18)

The exact-numbers companion to DESIGN.md. Spacing, shadow, cards and palette
selection were the vague parts of the kit; this reference fixes every value
so a bad prompt still lands on precise craft. Tokens live in
`core/tokens.css`; palettes in `layout-and-diversity-matrix.md`, applied by
`scripts/apply-brief.mjs`, gated by `scripts/check-palettes.mjs` and
`verification/verify.mjs` (quality + design-lint + a11y sections).

## 1. Spacing scale & rhythm contract

Base scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 128
(`--space-1/2/3/4/5/6/8/10/12/16/20/24/32`). Nothing off-scale; verify's
design-lint warns on section padding / grid gaps that are not multiples
of 4.

### Section padding tiers (vertical, fluid)

| Tier | Token | Value | At 390px | At 1440px |
|---|---|---|---|---|
| sm | `--space-section-sm` | clamp(2rem, 4vw, 3rem) | 32 | 48 |
| md | `--space-section-md` (= `--space-section`) | clamp(3rem, 6vw, 4.5rem) | 48 | 72 |
| lg | `--space-section-lg` | clamp(4rem, 8vw, 6.5rem) | 64 | 104 |
| xl | `--space-section-xl` | clamp(5rem, 10vw, 8.5rem) | 80 | 128 |

Tier by archetype family (matrix L1–L8):

| Family | Archetypes | Sections | Hero / closer |
|---|---|---|---|
| Marketing showcase | L1, L5, L7 | md | lg |
| Monumental / split | L2, L3 | md chapters | lg–xl hero |
| Editorial / ledger | L4, L6 | sm–md, hairlines separate | md |
| App workspace | L8 | no tiers: `p-4 sm:p-6 lg:p-8`, `space-y-6` | — |

Adjacent sections share one padding edge: if both carry `py-section-md`,
the visual gap is 2× the tier. Pick one owner per boundary (usually the
section itself, with the page wrapper at 0) and keep it consistent.
Bands with a background change (L7) keep their own padding on both sides.

### Stack gaps (inside a block)

| Token | px | Relationship |
|---|---|---|
| `--space-stack-xs` | 8 | eyebrow → title, label → control |
| `--space-stack-sm` | 12 | title → lead, card title → body |
| `--space-stack-md` | 20 | lead → actions, body → footer, paragraph → paragraph group |
| `--space-stack-lg` | 32 | block → block inside a section |
| `--space-stack-xl` | 48 | sub-section → sub-section |

The same relationship uses the same tier everywhere on the page. Rhythm
breaks (one card title 8px from its body, the next 20px) are what
design-lint and the eye both catch.

### Grid gaps & containers

| Token | Value | Use |
|---|---|---|
| `--gap-card` | 16px | card grids, KPI rows, bento tiles |
| `--gap-grid` | 24px | two-column / feature grids |
| `--gap-grid-lg` | 32px | editorial columns, footer columns |
| `--container-reading` | 42rem | prose measure (~68ch at 16px) |
| `--container-content` | 72rem | marketing pages |
| `--container-app` | 80rem | app shell content |
| `--container-wide` | 90rem | showcase stages, wide tables |
| `--container-gutter` | clamp(1rem, 4vw, 2rem) | side padding inside any container |

Tailwind: `py-section-lg`, `max-w-content`, `px-[var(--container-gutter)]`.

## 2. Elevation system (levels 0–4)

Shadow is a level with a job, not decoration. Light theme: two layered
shadows tinted by `--foreground` via `color-mix` (a warm palette casts a
warm shadow; raw black slabs are banned). Dark theme: the specular top
edge (`inset 0 1px 0 0 oklch(1 0 0 / 0.06)`) plus the border do the
separating; the drop shadow only grounds the layer.

| Level | Tokens | Recipe (light) | Use |
|---|---|---|---|
| 0 | `--elevation-0`, `shadow-none` | none | flat regions, hairline rows, nested wells |
| 1 | `--elevation-1`, `shadow-sm` (`shadow-xs` controls) | 0 1px 2px 6% + 0 2px 6px −2px 8% | resting cards, inputs, table wrappers |
| 2 | `--elevation-2`, `shadow-md` | 0 2px 4px 6% + 0 8px 16px −4px 10% | hover-raised cards, popovers, menus, sticky bars |
| 3 | `--elevation-3`, `shadow-lg` | 0 4px 8px 6% + 0 16px 32px −8px 14% | drawers, command palette, floating panels |
| 4 | `--elevation-4`, `shadow-xl` | 0 8px 16px 8% + 0 24px 48px −12px 18% | modals only |

Surface → level rules:

- Page canvas and sidebar/rail regions: level 0 (surface tint or hairline).
- Anything resting on the canvas that reads as an object: level 1 + border.
- Anything floating above content (menu, popover, tooltip): level 2 + border.
- Anything modal or sliding over a scrim: level 3 (drawer/palette),
  level 4 (dialog). Scrim + shadow, border optional.
- One level per nesting step: a level-1 card contains level-0 wells;
  a level-2 popover contains level-0 rows. Card-in-card at the same level
  is the classic mush.
- Hover: interactive cards move exactly one level (1→2) **or** strengthen
  the border to `--border-strong`. Never both, never translate/scale.
- Lint bans `shadow-[...]` arbitrary values, `shadow-2xl`, `shadow-inner`
  and raw `box-shadow` outside tokens.css. The one exception is a
  token-coloured ring shadow: `shadow-[0_0_0_1px_var(--border)]`.

## 3. Card anatomy contract

### Padding tiers

| Tier | Token | px | Jobs |
|---|---|---|---|
| compact | `--card-pad-compact` | 16 | KPI tiles, timeline cards, dense list cards |
| standard | `--card-pad` | 20 | default content cards |
| feature | `--card-pad-lg` | 24 | chart, pricing, media cards |
| hero | `--card-pad-xl` | 32 | bento feature tiles, empty states, CTA cards |

Header bottom padding and footer top padding are tier − 8px, so the
title/body/footer stack reads tighter than the card edge. The shadcn
`Card` primitive's p-6 header/content is the feature tier; compact tiles
override to p-4.

### Separation decision menu (pick exactly one)

| Context | Treatment |
|---|---|
| Card on page canvas (default) | `bg-card border border-border shadow-sm` (level 1) |
| Card inside a surface region / dense grid | `bg-card border border-border shadow-none` (level 0) |
| Well nested inside a card | `bg-surface` or `bg-muted`, no border, no shadow |
| Highlighted / recommended (one per view) | `bg-primary-subtle border border-primary-border shadow-sm` |
| Status card | `bg-<status>-subtle border-<status>-border`, icon + text; never a solid status flood |
| Editorial / Swiss (L6) | hairline top border only, no box at all |

Never border + tint + shadow together; never double borders (card border
plus an inner wrapper border at the same inset).

### Concentric radius

Outer radius = inner radius + inset padding. Card outer is
`--radius-card` = 12px.

| Inset | Inner radius | Token / class |
|---|---|---|
| 0 (flush media) | 11px (12 − 1px border) | inherits via `overflow-hidden` |
| 4px (`p-1`) | 8px | `--radius-media`, `rounded-lg` |
| 8px (`p-2`) | 4px | `rounded` |
| 16px+ | 2px floor | `rounded-sm` or square media |

Segmented controls are the same rule: `rounded-lg` track at `p-1` →
`rounded-md` active tab. A `rounded-xl` box inside a `rounded-xl` box at
small padding always looks wrong; step the inner one down.

### Media aspect ratios

| Media | Ratio | Notes |
|---|---|---|
| Feature card top | 16/10 | photography, product shots |
| Catalogue / product | 4/3 | denser grids |
| Avatar / thumbnail | 1/1 | `rounded-full` avatars, `--radius-media` thumbs |
| Chart well | 16/7, min-h 240px | never collapses; summary text above |
| Video | 16/9 | poster frame required |

Media always carries `width`/`height` or a CSS `aspect-ratio` (verify CLS
+ geometric gates). A large tinted box containing only an icon where
media belongs is placeholder media — verify warns; use a real image, a
working product miniature, or remove the box.

### One hover behaviour per card type

| Type | Hover | Focus twin |
|---|---|---|
| Static (metric, chart, info) | none | — |
| Interactive / link card | border → `--border-strong` **or** elevation 1→2 (one per surface) | `focus-visible:ring-2 ring-ring` |
| Media card | media scales 1.03 inside `overflow-hidden`; card still | ring on the link |
| Selectable | hover previews border; selected = `border-primary bg-primary-subtle` | ring + `aria-checked`/`aria-pressed` |

Transition colour/border/shadow/transform only, `--duration-fast`.
No card-body translate or scale, ever — it reads as a template.

## 4. Palette selection, mechanically

1. Roll the tuple (`scripts/roll-brief.mjs`) — curated palette or bespoke
   seed hue. Never hand-pick from habit, never hand-copy a palette block.
2. Apply it: `node scripts/apply-brief.mjs --project <dir>` writes both
   themes into tokens.css and the font link from the voice. Neutrals
   derive tinted from the primary hue; the opposite polarity derives from
   the same seed; `--primary-foreground`, `--ring` and `--input` are
   contrast-solved. Idempotent; `--dry-run` prints the diff.
3. Gate it: `node scripts/check-palettes.mjs` (matrix + bespoke hues +
   core tokens) and verify's token-contrast matrix on the project.

Contrast floors (both themes, WCAG 2.x ratios; APCA advisory only):

| Pair | Floor |
|---|---|
| foreground / background | 4.5 hard (12 target) |
| muted-foreground / background | 4.5 hard |
| primary-foreground / primary | 4.5 hard |
| ring / background | 3.0 hard |
| input / background | 3.0 hard |
| border / background (decorative) | 1.5 warn |
| dark background lightness | L ≤ 0.165 (chalky ceiling) |

Selection rules that used to be folklore, now enforced: light primaries
(saffron, citron, and every dark-polarity primary) take **ink**
`--primary-foreground`, not white — white on deep-forest-jade was 2.98:1.
`--ring` is the primary solved darker when the primary itself is under
3:1 on the background (citron, saffron). The matrix `--accent` is the
saturated brand accent and lands in `--accent-brand`; `--accent` remains
the hover-surface tint. Bespoke primaries are lightness-**solved** to
4.6:1 against their text colour — fixed lightness fails some hues for
both white and ink text.

## 5. Quality gates that watch all of this (verify.mjs)

- **Hard-fail:** axe WCAG A/AA violations (vendored axe, light + dark +
  mobile), token-contrast floors above, dead in-page anchors,
  example.com canonical.
- **Warn with fix hints:** bare `href="#"` links, empty regions/voids,
  placeholder (icon-well) media, unmarked proof stats (ground them in
  the brief `facts` ledger or mark `data-assumed`), axe best-practice
  and incomplete results.
- **Design-lint (warn):** section padding / gaps off the spacing scale,
  type-ratio sanity (h1/body 1.5–5, h2/body ≥ 1.15), > 3 font families,
  > 28 rendered colours, density under 200 chars/1000px, > 3 icon sizes
  in controls. Metrics land in the report's `designLint` section;
  `quality` and `a11y` sections carry the rest.

## 6. Pre-ship checklist

- [ ] Section tiers chosen per archetype family; one padding owner per boundary
- [ ] Stack gaps repeat identically across sibling blocks
- [ ] Every shadow is a level (0–4); no arbitrary shadow utilities
- [ ] Cards: one padding tier, one separation treatment, concentric inner radius
- [ ] Media has aspect ratio + dimensions; no icon-well placeholders
- [ ] Palette applied via apply-brief; check-palettes + verify a11y/quality/designLint reviewed
- [ ] Proof numbers grounded (`facts` ledger) or `data-assumed`

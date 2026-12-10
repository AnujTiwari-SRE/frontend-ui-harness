# v0 & Vercel Components and Craft (v14)

An **additive, selectable toolkit** — never a default. Register it in a
DesignBrief when the product is a developer tool, an AI/infrastructure
product, technical SaaS, or an editorial-technical showcase. Everything
here composes with the existing rules: OKLCH semantic tokens only,
90/8/2 discipline, no unrequested purple/violet, GPU-only motion,
Homepage-Preservation Mode untouched (a frozen homepage's tokens beat
every preset, including these).

Companion files: palettes `geist-void` / `geist-porcelain` are
registered in `layout-and-diversity-matrix.md` and ship as full theme
files in `core/themes/` (apply with `scripts/apply-theme.sh --theme
geist-void|geist-porcelain`). Two kit Goldens already implement parts
of this system — `CommandPalette` and `CodePreviewCard`; this reference
is their v0-grade spec and extension, not a replacement.

## 1. The Geist typographic voice

Registered as voice 7, **Geist Precision**, in the diversity matrix.

```css
--font-sans: "Geist", "Geist Sans", -apple-system, BlinkMacSystemFont, sans-serif; /* font-display: swap */
--font-mono: "Geist Mono", ui-monospace, SFMono-Regular, monospace;
```

| Role | Spec |
|---|---|
| Monumental hero | `font-semibold tracking-[-0.04em] leading-[1.04]`, `text-wrap: balance` |
| Section H2 | `font-semibold tracking-[-0.025em] leading-[1.15]`, balanced |
| Card/tile title (H3) | `text-sm font-medium tracking-[-0.01em] leading-snug` |
| Body | `text-sm leading-relaxed`; `text-muted-foreground` for secondary, `text-foreground` for primary prose |
| Eyebrows, table headers | `font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground` |

Precision rules: `tabular-nums` on **every** metric, latency readout,
line number, price, version tag, and timestamp — no exceptions.
Weights inside UI controls are `500`/`600`; `700` is for marketing
display only. Mono is a *voice* (labels, telemetry, code), never body
copy.

## 2. The Geist palettes (calibrated, copy-ready)

Full token sets live in `core/themes/geist-void.css` and
`geist-porcelain.css`; the core ladder:

**geist-void** (dark) — background `oklch(0.11 0.004 260)` · surface
`0.135` · card `0.155` · elevated `0.185` · foreground `oklch(0.96
0.003 260)` · muted-foreground `0.66` · border `0.24` · border-strong
`0.34` · primary = foreground-inverted (`0.96` on `0.12`).
**geist-porcelain** (light) — background `oklch(0.985 0.002 250)` ·
surface `0.965` · card `oklch(1 0 0)` · elevated `0.945` · foreground
`oklch(0.14 0.005 260)` · muted-foreground `0.46` · border `0.90` ·
border-strong `0.80` · primary `oklch(0.16 0.006 260)` on `0.985`.

Hierarchy comes from **lightness steps + 1px hairlines**, never heavy
shadows. The primary is monochrome by design; a *calibrated domain
accent* may replace it when the product has one (emerald
`oklch(0.74 0.16 158)`, cyan `oklch(0.76 0.14 205)`) — one accent,
stated in the DesignBrief, never a rainbow. Both files also define the
extended tokens: `--syntax-keyword/string/fn/comment`, `--glow`,
`--gradient-hero`, `--shadow-elevated`, `--ease-expo`.

## 3. Structural styling craft

### Shared-border hairline grids + `+` crosshairs
```css
.hairline-grid { border: 1px solid var(--border); }
.hairline-grid > * { border-right: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.crosshair { position: absolute; width: 9px; height: 9px; pointer-events: none; color: color-mix(in oklch, var(--muted-foreground) 50%, transparent); }
.crosshair::before, .crosshair::after { content: ""; position: absolute; background: currentColor; }
.crosshair::before { left: 4px; top: 0; width: 1px; height: 9px; }
.crosshair::after { top: 4px; left: 0; height: 1px; width: 9px; }
```
Place crosshairs at structural intersections only (grid corners,
section joints) — registration marks, not confetti. Max ~6 per view.

### Top 1px specular edge (dark surfaces)
Already baked into the Geist themes' dark shadows:
`inset 0 1px 0 0 oklch(1 0 0 / 0.07)` ahead of the drop shadow. Depth
without blur. On light surfaces the hairline border does the work —
no specular line.

### Pointer-tracked radial spotlight
The motion reference's spotlight pattern, border-flavoured: the
radial gradient uses `--glow` and illuminates the **border** via a
masked `::before` ring; strictly `@media (hover: hover) and
(pointer: fine)`, opacity transition only, one delegated listener.

### Translucent sticky chrome
```css
.site-chrome { position: sticky; top: 0; backdrop-filter: blur(12px);
  background: oklch(from var(--background) l c h / 0.82);
  border-bottom: 1px solid var(--border); }
```
The v12 fixed-collision gates still apply: chrome never overlaps a
heading at top or scrolled positions.

## 4. Component specifications

### CodePreviewCard (extends the kit Golden)
Header bar: file/shell tabs (`border-b border-border`), the active tab
carries a 2px `--primary` underline indicator; right side holds the
language/runtime pill (mono, 11px) and `CopyButton` — label flips
`Copy` → `Copied` for 1.6s with `aria-live="polite"`, focus returns to
the button. Body: Geist Mono, `tabular-nums` line numbers in
`--syntax-comment`, code coloured only via `--syntax-keyword`,
`--syntax-string`, `--syntax-fn`, `--syntax-comment`. Container is
`min-w-0` with internal horizontal scroll — code never widens the page.
Keyboard: tabs are a real `tablist` (arrow keys move, per ARIA tabs).

### CommandPalette (the kit Golden, v0 contract)
Trigger button shows the label + `<kbd>⌘K</kbd>` badge. Opens on
`⌘K`/`Ctrl+K` from anywhere; backdrop-blurred dialog; filter input at
`text-base md:text-sm` (16px on mobile — no iOS zoom); grouped results;
`ArrowUp/ArrowDown` move the active row (highlight =
`--primary-subtle` bg), `Enter` runs, `Escape` closes and restores
focus to the trigger. Empty query shows recents/groups, never a blank
box. One palette per page (see the AppShell/PageHeader mount rule).

### SegmentedPill & sliding tab indicator
Container `rounded-xl p-1 bg-surface border border-border`; active
pill `rounded-lg bg-card border border-border-strong`. The pill is a
single element moved with `transform: translate3d(x, 0, 0)` (measure
the active button's `offsetLeft`), 240ms `--ease-expo`; never animate
width. Buttons are real `<button role="tab">` (or radio group) with
arrow-key support matching the visual model.

### Custom accessible select (`.lc-select`)
The Blueprint 13 pattern, formalised. Trigger: `<button
aria-haspopup="listbox" aria-expanded>`, `h-10 md:h-9`, `min-w-0`
with truncated label, chevron rotates `rotate(180deg)` on open
(transform only). Popover: `role="listbox"`, options `role="option"
aria-selected`, active option shows the check icon. Keys: `ArrowUp/
ArrowDown` move, `Enter/Space` select, `Escape` closes and refocuses
the trigger, typeahead by first letter. Click-outside dismisses.
**Raw `<select>` never ships** (lint law, unchanged).

### CrosshairGrid & MetricSparkTile
Hairline-divided KPI tiles (the `.hairline-grid` above): mono
uppercase micro-label, `tabular-nums` primary figure at `text-2xl
font-semibold tracking-[-0.02em]`, delta badge ≤ 28px tall in the
subtle tint pairs (`bg-success-subtle` / `bg-destructive-subtle` —
never solid), inline SVG sparkline stroked with `var(--chart-1..5)`
only, `aria-hidden` (the figure + delta carry the meaning in text).

### InteractivePreviewStage
A framed live preview (the L1 archetype's stage): toolbar with a
Desktop / Mobile (375px) viewport switcher (SegmentedPill), a
Light/Dark polarity toggle that scopes `data-theme` to the frame
only, and a status/streaming dot (opacity pulse, stilled under
reduced motion). The frame holds a **live interactive surface** —
a real demo, an embedded build, a working mini-app — never a
screenshot placeholder. Frame chrome uses CrosshairGrid hairlines;
the stage keeps `aspect-ratio` reserved so loading it shifts nothing
(CLS gates apply).

# DESIGN.md — Actionable Design Spec (Architect fills the project-specific choices once)

## Typography hierarchy & scale
| Role | Size / line-height | Weight | Token usage |
|---|---|---|---|
| Display | 36/40 | 600 | text-foreground, tracking tight |
| H1 | 30/36 | 600 | one per page |
| H2 | 24/32 | 600 | section heads |
| H3 | 18/28 | 600 | card titles |
| Body | 16/24 (app UI may use 14/20) | 400 | text-foreground |
| Small / muted | 14/20, 12/16 | 400 | text-muted-foreground |
Fonts: --font-sans for UI, --font-mono only for code, IDs and tabular numbers. Never a third family without an Architect decision.

## Spacing rhythm (4px / 8px)
Use only 4, 8, 12, 16, 24, 32, 48, 64. Inside a card: 16-24 padding. Between sections: 32-48. Between a label and its control: 8. Between a heading and its body: 8-12. Arbitrary spacing values are a lint-level smell: if it is not on the rhythm, the layout is wrong, not the scale.

## Surface layering
Page = bg-background. Regions (sidebar, table wrapper) = bg-surface or bg-muted. Raised content = bg-card with border-border and shadow-sm. Floating = bg-popover with shadow-md. Never stack card-on-card-on-card; one elevation step per nesting level. Dark mode uses the same steps via tokens — never add dark: colour overrides.

## Layout density modes
- Comfortable (marketing, onboarding): 24-32 gaps, body 16.
- Compact (dashboards, tables, admin): 12-16 gaps, body 14, row height 40-48.
Pick one per surface in the Architect blueprint and stay in it for the whole surface.

## Responsive rules
- 390px mobile: single column, sidebar becomes topbar/drawer, tables become stacked rows or horizontal scroll inside their card (page itself never scrolls sideways), primary action full-width or sticky bottom.
- 768px tablet: two columns where content earns it, sidebar collapsible.
- 1440px desktop: max content width 80rem for apps, 72rem for reading; extra space goes to margins, not stretched tables.
Test order is mobile first: if 390 works, scale up; never the reverse.

## Anti-slop prohibitions (explicit)
No default purple/indigo gradients. No unprompted 3-card bento grids. No heavy drop shadows (shadow-lg is for modals only). No double borders. No emoji UI icons. No centred-everything app layouts. No fake data that reads as filler.

## Bad vs. Good — Pair 1: colour
BAD:
```tsx
<div className="bg-white text-gray-500 border border-gray-200 shadow-xl">
```
GOOD:
```tsx
<div className="bg-card text-muted-foreground border border-border shadow-sm">
```

## Bad vs. Good — Pair 2: primary action
BAD:
```tsx
<button className="bg-blue-500 rounded px-3 py-2">Submit</button>
```
GOOD:
```tsx
<Button className="bg-primary text-primary-foreground">Invite member</Button>
```

## Bad vs. Good — Pair 3: spacing & hierarchy
BAD:
```tsx
<section style={{ marginTop: 37 }}><h1>Dashboard</h1><h1>Reports</h1><p>Sample Text</p></section>
```
GOOD:
```tsx
<section className="mt-8 space-y-2"><h1 className="text-3xl font-semibold text-foreground">Revenue operations</h1><p className="text-sm text-muted-foreground">Paid invoices and failed payments for the last 30 days.</p></section>
```

## Bad vs. Good — Pair 4: states
BAD:
```tsx
{rows.length === 0 ? null : <Table rows={rows} />}
```
GOOD:
```tsx
{status === "loading" ? <StateViews.Loading /> : status === "error" ? <StateViews.Error onRetry={refetch} /> : rows.length === 0 ? <StateViews.Empty action={openInvite} /> : <DataTable rows={rows} />}
```

## Project choices (Architect fills)
- Product / audience:
- Aesthetic direction (one): minimal / editorial / calm SaaS / bold / data-dense
- Brand hue for --primary (HSL channels):
- Density mode per main surface:
- Voice of copy (3 adjectives):
- Explicitly NOT this style:

## Data Visualization Standards
- Series colours come ONLY from --chart-1..--chart-5, referenced as var(--chart-N) (full colour values, Recharts-compatible). Never a palette class, never a hex in a chart prop — lint flags stroke/fill hex in components.
- Numbers in charts, axes and summaries use tabular numerals (tabular-nums / font-mono) so digits never jitter.
- Every chart has: a text summary or aria-label describing the trend, an accessible tooltip (keyboard-reachable data via the summary/table), and gridlines/axes in var(--border) / muted-foreground tokens.
- No rainbow pie charts. Pie/donut only for <= 4 parts-to-whole categories, in chart-token order. Prefer bars for comparison, lines/areas for time.
- Charts size explicitly (min-height or aspect ratio) so responsive containers never collapse to 0px. Animation off under prefers-reduced-motion.

## Motion & Motion Graphics Standards
- Motion is purposeful: it explains state change, continuity or hierarchy. If it explains nothing, delete it. Full discipline: skills/ui-motion/SKILL.md.
- Animate ONLY GPU-composited properties: transform, opacity, clip-path, filter. NEVER animate layout properties: width, height, top, left, margin, padding (lint flags these inside @keyframes).
- Durations/easings come from tokens: --duration-instant/fast/normal/slow/cinematic, --ease-out/in-out/snappy/spring. No magic numbers, no transition-all — target the exact property.
- Stagger is capped: total entrance stagger <= 350ms. Above-the-fold content is visible immediately (no scroll-observer gating at opacity: 0).
- prefers-reduced-motion is mandatory: tokens collapse durations automatically; JS libraries must check the media query / MotionConfig reducedMotion="user" and snap to final state.
- Infinite animation only on genuinely continuous indicators (a spinner), never on reading content.

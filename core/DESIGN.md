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
Page = bg-background. Regions (sidebar, table wrapper) = bg-surface or bg-muted. Raised content = bg-card with border-border and shadow-sm. Floating = bg-elevated / bg-popover with shadow-md. The v5 ladder (background < surface < card, elevated on top; border, then border-strong for inputs and emphasis) exists so adjacent layers always differ by a visible step — if a card, input or rail blends into the canvas, the ladder was ignored, not the palette. Never stack card-on-card-on-card; one elevation step per nesting level. Dark mode uses the same steps via tokens — never add dark: colour overrides.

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

## Colour budget — 90 / 8 / 2 (hard contract)
- **90% neutral:** canvas, surfaces and text — `--background`, `--surface`, `--card`, `--foreground`, `--muted-foreground`. Most of every screen is this.
- **8% subtle:** borders and tinted status surfaces — `--border`, `--border-strong`, `bg-warning-subtle border-warning-border`, `bg-info-subtle`, and the other `*-subtle` / `*-border` pairs.
- **2% saturated:** `--primary` only, reserved strictly for the single primary CTA per view, the active tab/nav indicator, and focus rings.
- NEVER put decorative coloured vertical bars (`|`) on section headings. NEVER flood entire cards, rows or panels with solid `--warning`, `--destructive` or `--success` backgrounds — status is a tint + border + icon, never a flood (use `AlertSurface`). Solid status colour is for small elements only: dots, icons, badges, the 3px accent edge.

## Mandatory spacing scale (no vague spacing)
- Page container padding: `p-4 sm:p-6 lg:p-8` (16px–32px).
- Vertical section rhythm: `space-y-6` (24px) between sections; never stack sections with < 16px gap.
- Card internal padding: minimum `p-5` (20px) on standard cards and panels; `p-4` (16px) minimum on compact KPI tiles or timeline cards. Never `p-1`, `p-2` or `p-3` on cards (lint-enforced).
- Grid & sibling card gaps: `gap-4` (16px) minimum; `gap-6` (24px) for primary two-column layouts.
- Form spacing: `space-y-4` (16px) between fields, `space-y-2` (8px) between Label and input, `gap-2` (8px) between action buttons.

## Workspace & layout rules
- Always place a full-width `PageHeader` (`border-b`) above multi-column workspaces, so sidebars and inspector rails extend full height from the header down — never leave an empty top-right quadrant.
- Pin bottom chat/note composers inside their flex/grid scroll container (`shrink-0 border-t`, `data-sticky-composer`) so they never clip below the fold.
- Hide repetitive per-row action buttons until `group-hover` / `group-focus-within` on routine items; keep them visible only on warning/error items.

## Bad vs. Good — Pair 5: surface separation
BAD:
```tsx
<div className="bg-background p-3"><div className="bg-background">Invoice #1042 — paid</div></div>
```
GOOD:
```tsx
<div className="bg-background p-4 sm:p-6"><Card className="bg-card border-border shadow-sm"><CardContent className="p-5">Invoice #1042 — paid</CardContent></Card></div>
```

## Bad vs. Good — Pair 6: tinted alert row vs. solid block
BAD:
```tsx
<div className="bg-warning text-warning-foreground p-4">Warning: Pod demo is in CrashLoopBackOff, restarts 40</div>
```
GOOD:
```tsx
<AlertSurface variant="warning" title="Back-off restarting failed container">Pod demo is Waiting (CrashLoopBackOff), restarts 40.</AlertSurface>
```

## Bad vs. Good — Pair 7: breathable spacing
BAD:
```tsx
<div className="space-y-2 p-2"><Card className="p-2">…</Card><Card className="p-3">…</Card></div>
```
GOOD:
```tsx
<div className="space-y-6 p-4 sm:p-6 lg:p-8"><Card><CardContent className="p-5">…</CardContent></Card><Card><CardContent className="p-5">…</CardContent></Card></div>
```

## Optical Typography Rules
Type is set optically, not by raw scale steps. Fluid sizes come from tokens: `--text-display`, `--text-h1`, `--text-h2` (clamp-based, in tokens.css).
- Hero/Display: `text-[length:var(--text-display)] font-semibold tracking-[-0.03em] leading-[1.08]`
- Page H1: `text-[length:var(--text-h1)] font-semibold tracking-[-0.02em] leading-[1.15]`
- Section H2: `text-[length:var(--text-h2)] font-semibold tracking-[-0.015em] leading-[1.25]` — H2 always renders 16px–18px, visibly larger than the 14px body; a flat 14px section heading is a defect (verify.mjs fails any page whose largest h2 is no bigger than body text).
- Dark surfaces use the deep obsidian-slate ladder in tokens.css (background L 0.125, surface 0.155, card 0.185, elevated 0.225, border 0.265) with the specular card top edge (`inset 0 1px 0 0 oklch(1 0 0 / 0.06)` in `--shadow-sm`/`--shadow-md`); chalky L ≥ 0.18 canvases and loud L ≥ 0.35 borders are banned (verify.mjs dark-canvas gate).
- Card Title H3: `text-sm font-semibold tracking-[-0.01em] leading-snug`
- Body: `text-sm leading-relaxed text-foreground`; editorial/long-form: `text-base leading-[1.65] max-w-prose`
- Micro-labels / eyebrows / table headers: `text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground`
- **Weight restraint:** `font-medium` (500) and `font-semibold` (600) carry UI hierarchy. `font-bold` / `font-extrabold` only in hero marketing headlines (lint enforces this in `components/ui/*` and `components/golden/*`).
- **Truncation:** always pair `truncate` or `line-clamp-2` with `min-w-0` on flex children, so long titles, emails and resource IDs never push sibling buttons off-screen (lint-enforced).
- Headings wrap with `text-wrap: balance`, paragraphs with `text-wrap: pretty` (set globally in tokens.css) — no single-word orphan lines.

## True Fluid & Container-Aware Responsiveness
- **Viewport units & safe areas:** always `min-h-dvh` / `h-dvh`, never `min-h-screen` / `h-screen` — 100vh clips behind mobile browser chrome (lint-enforced). Sticky mobile bottom bars and drawers add `pb-[max(1rem,env(safe-area-inset-bottom))]`.
- **Container queries for reusable cards:** wrap multi-column workspace panes in `@container`; inside adaptive cards (MetricCard, ListDetailPage, horizontal media/stat cards) use `@sm:` / `@md:` variants so they reflow by parent width, not viewport width alone.
- **Mobile input & tap ergonomics:** `Input`, `Textarea` and `SelectTrigger` use `text-base md:text-sm` (16px on mobile prevents iOS Safari focus-zoom; lint bans `text-xs` on them). Interactive controls under 768px keep >= 40px height (`h-10`, `md:h-9` on desktop) with `gap-2` (>= 8px) between adjacent buttons.
- **Toolbars & tables:** filter/action toolbars are `flex flex-wrap items-center gap-2`; tables wrap in `overflow-x-auto` and secondary columns are `hidden md:table-cell`.

## High-Craft UI Details
- **Concentric corners:** a `rounded-xl` container padded `p-1.5`/`p-2` steps its inner tab, pill or nested surface down to `rounded-lg` — never `rounded-xl` inside `rounded-xl` at small padding. Radius tokens are concentric by construction (`--radius-sm/md/lg/xl` are calc steps of `--radius`).
- **Optical icon sizing:** `size-4 stroke-[1.75] shrink-0` beside `text-sm` buttons/items; `size-3.5 stroke-[1.75] shrink-0` beside `text-xs` badges/micro-labels.
- **Tactile feedback & focus:** interactive buttons/cards use `transition-[color,background-color,border-color,transform] duration-150 active:scale-[0.99]` and one unified focus treatment: `focus-visible:ring-2 focus-visible:ring-ring`.
- **Actionable empty states:** every empty view renders (1) a `size-10 rounded-full bg-surface border border-border` icon container, (2) a concise title + one-line muted description (`max-w-sm`), (3) a single primary CTA. No dead-end empty screens.
- **Geometry-matched skeletons:** loading skeletons mirror the loaded state's exact outer height and inner block structure — same card, same rows, same avatar/title/line blocks — so content never shifts layout when it arrives (verify.mjs budgets CLS <= 0.1).
- Section rhythm uses the fluid token: `py-[var(--space-section)]` / `space-y-[var(--space-section)]` for page-level bands (clamp 2.5rem-4.5rem).

## v0 Precision & Anti-Slop Rules
- **Bento & Interactive Proof:** marketing/feature sections pair a `BentoGrid` (`grid-cols-1 md:grid-cols-6` or 12, asymmetric `col-span-4` + `col-span-2` cards) with interactive mini-UI previews — a `CodePreviewCard`, live filter toggles, sparklines — instead of static walls of text or icon-feature rows. Every bento card proves something with a working miniature, not a paragraph.
- **Command-First & Responsive Overlays:** every authenticated workspace shell (AppShell or PageHeader) exposes a ⌘K / Ctrl+K `CommandPalette` trigger with `<Kbd>` hints. Modal forms and detail inspectors use `ResponsiveDialog`: desktop `Dialog` at >= 768px, mobile bottom `Drawer` at < 768px with safe-area padding. One overlay component, two native shapes — never a cramped desktop modal squeezed onto a phone.
- **Domain-Authentic Copy & Anti-Slop:** never `Lorem ipsum`, `John Doe`, `Jane Doe`, `Acme Inc`, `test@example.com`, emoji inside headings/buttons/badges, or un-tokenized rainbow/purple-cyan AI gradients (`from-purple-*`, `from-indigo-* to-cyan-*`) — lint flags the copy and gradient clichés. Write concise, realistic domain microcopy and action-oriented button labels (`Create workspace`, `Export CSV`, `Run verification`), never generic `Submit` or `Click here`.
- **Hairline & Segmented Control Craft:** dividers are 1px `border-border` hairlines, never shadows-as-borders. Segmented controls are compact `Tabs` (`bg-surface p-1 rounded-lg`, active trigger `rounded-md`). Any ID, token, URL or code block gets a `CopyButton` with Copy -> Check micro-feedback. Numbers anywhere in chrome (latencies, counts, shortcuts) are `tabular-nums`.
- **Theme presets:** two v0-grade presets ship in `core/themes/` — `vercel-mono` (pure grayscale ladder, foreground-inverted primary, Geist) and `linear-indigo` (cool-obsidian surfaces, hairline borders, electric indigo, Geist/Inter). Apply with `scripts/apply-theme.sh --theme <name>` / `apply-theme.ps1 -Theme <name>`; presets replace tokens.css wholesale, named brand themes (indigo/teal/violet/rose/amber) swap only `--primary`.

## Discovery & head contract (v11 — ui-seo)
- Every shipped page carries: `<title>` 10–65 chars, meta description 50–170 chars, absolute https canonical, `og:title` / `og:description` / `og:type` / `og:url`, and JSON-LD (WebSite + Organization minimum; SoftwareApplication on SaaS pages, Product on catalogue pages, BreadcrumbList on deep pages). No FAQ/HowTo schema — those rich results are retired.
- Exactly one `<h1>` per page; `<main>`, `<header>` and `<footer>` landmarks always present. Framework metadata (Next `metadata` export, TanStack `head`) follows the same contract — verify.mjs gates the rendered output, lint-ui gates static `index.html`.
- `robots.txt` (with an absolute `Sitemap:` line) and `sitemap.xml` (one `<url>` per public route) live in the static root. The starter origin `https://example.com` is a placeholder: replacing title, description, canonical, OG and sitemap URLs with the production brand and origin is a launch-checklist step in ui-harness-init — shipping the placeholder is a defect that checklist exists to catch.

## Project choices (Architect fills)
- Product / audience:
- Aesthetic direction (one): minimal / editorial / calm SaaS / bold / data-dense
- Brand hue for --primary (OKLCH, e.g. oklch(0.54 0.19 258)):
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

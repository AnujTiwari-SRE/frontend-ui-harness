# Domain Rules — Charts & Data Visualization (Recharts, ECharts, Chart.js)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- One chart library per project (manifest decides: Recharts v3 default for React). Series colours ONLY from var(--chart-1..5) in token order; grid/axis from var(--border) and muted-foreground. Lint flags hex/rgb in stroke/fill props.
- Every chart: explicit size (min-height/aspect on the container), a text summary or aria-label of the trend, tabular-nums for figures, and a data-table or summary equivalent for screen-reader and keyboard users.
- Recharts v3: pass colours as stroke="var(--chart-1)" / fill="var(--chart-1)" (tokens hold full colour values for this). ChartContainer/ChartTooltip from components/ui/chart.tsx; isAnimationActive follows useReducedMotion.
- ECharts: build option objects from a token-reading helper (getComputedStyle on :root), theme re-init on dark toggle; never duplicate the palette in JS literals.
- Chart.js: register a token theme plugin; defaults.font and grid colours come from tokens at init and on theme change.
- No rainbow pies (<= 4 slices, parts-to-whole only), no dual-axis charts without a blueprint justification, no 3D charts, ever.
- Empty/loading/error states apply to charts exactly like tables: skeleton block, empty message, retry.

## Bad vs. Good
BAD:
```
<BarChart data={d}><Bar dataKey="a" fill="#3b82f6"/><Bar dataKey="b" fill="#f97316"/></BarChart>
```
GOOD:
```
<ChartContainer config={config} className="min-h-[240px]">
  <BarChart data={rows} aria-label="Weekly collections by plan, Growth leading">
    <CartesianGrid stroke="var(--border)" /><XAxis tick={{ fill: "var(--muted-foreground)" }} />
    <Bar dataKey="growth" fill="var(--chart-1)" /><Bar dataKey="scale" fill="var(--chart-2)" />
    <ChartTooltip content={<ChartTooltipContent />} /></BarChart></ChartContainer>
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.

## Public Chrome, Error Boundaries & SaaS Widgets (v8 — all stacks)
Every project ships the public chrome and SaaS widgets, implemented the way this stack does it (component names are the contract; syntax is the stack's):
- **SiteHeader** — sticky `h-16 border-b border-border bg-background/85 backdrop-blur` public top bar: dual-theme **BrandMark** (token-coloured vector mark, or light/dark image pair — never a single logo file that dies on theme toggle), active nav links, mobile drawer (Sheet/dialog), theme toggle, Sign in (ghost) + primary CTA.
- **SiteFooter** — `border-t border-border bg-surface` multi-column footer: BrandMark, link groups from data, a **StatusWidget** slot (rounded-full operational pill with status dot + tabular-nums latency), legal row.
- **ProseLayout** — /privacy, /terms, /cookies, /security, docs, changelogs: eyebrow badge, fluid H1 (`--text-h1`), tabular-nums updated date, sticky desktop TOC, `max-w-prose` reading column at `leading-[1.65]`.
- **FileDropzone** — keyboard-accessible drag-and-drop uploader: MIME/extension validation, max-size guard, per-file progress, removable preview cards, errors via AlertSurface (never silent drops).
- **NotificationBell** — Popover notification center: unread count badge, scrollable feed, tabular-nums relative timestamps, "Mark all as read".
- **HoldingState / error boundaries** — HoldingState is the one centered holding screen (verification, waitlist, pending); **403** = ForbiddenState on HoldingState, **404** = NotFoundState, route errors = the framework's error boundary rendering the shared fallback (real message + retry). Never a framework default error page.
- **Illustrations** — geometric SVG artwork marked `data-illustration="true"`, coloured ONLY with CSS variables (`var(--primary)`, `var(--primary-subtle)`, `var(--card)`, `var(--border)`, `var(--chart-1..5)`), so it re-themes with the dark class. UI icons stay Lucide-only.

## v0 Interactive & Precision Patterns (v9 — all stacks)
Checklist for every surface this stack builds:
- [ ] **BentoGrid** — marketing/feature sections use the asymmetric bento (`md:grid-cols-6`, col-span-4 + col-span-2) with interactive mini-UI previews in the cards, never static text walls or icon-feature rows.
- [ ] **CommandPalette (⌘K)** — the workspace shell exposes a `Search... ⌘K` trigger (`data-command-trigger`) with `<Kbd>` hints; Cmd+K / Ctrl+K opens the palette from anywhere; Escape closes it.
- [ ] **ResponsiveDialog** — modal forms and inspectors are Dialog on desktop (>= 768px) and a bottom Drawer/sheet with safe-area padding on mobile (< 768px). One component, two native shapes.
- [ ] **FilterBar** — data toolbars pair debounced search with Popover facet filters (count badges), removable active pills and Reset, directly above the table/list.
- [ ] **CopyButton** — every ID, token, URL and code block has copy with Copy -> Check feedback (1500ms); code samples live in a tabbed CodePreviewCard with tabular-nums line numbers.
- [ ] **Anti-slop copy** — domain-authentic microcopy only: no Lorem ipsum, John/Jane Doe, Acme Inc/Corp, test@example.com, emoji in headings/buttons/badges, generic Submit/Click here, or un-tokenized purple/cyan AI gradients (lint enforces the copy and gradient clichés).
- [ ] **PromptComposer** (AI surfaces) — auto-growing textarea (16px mobile text), attachment slot, mode pill, suggestion chips, Enter submits / Shift+Enter newline, pinned with data-sticky-composer.

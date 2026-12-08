# Stack Rules — DaisyUI v5 (semantic theme, no palette classes)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- DaisyUI v5 themes are CSS-first: define ONE custom theme in CSS with @plugin "daisyui/theme" whose --color-primary, --color-base-100, --color-base-content, --color-accent, --color-error etc. are set FROM the harness tokens (var references / the same HSL channels as tokens.css). Light theme on :root, dark theme under [data-theme="dark"] to match the harness toggle.
- Components use DaisyUI semantic classes only: btn btn-primary, card bg-base-100, text-base-content/70 via tokens, badge-success etc. mapped to status tokens. Raw Tailwind palette utilities (bg-blue-500) remain banned — lint enforces it.
- Radius: --radius-selector/--radius-field/--radius-box map to --radius-sm/md/lg. Depth/shadow stays at the harness's subtle shadow-sm/md.
- One primary action per view, five states, real copy — DaisyUI's defaults do not exempt any AGENTS.md rule. Loading: skeleton class; empty/error: token-styled blocks, not raw alert colours outside the theme map.
- Icons stay Lucide (lucide-react or the sprite). DaisyUI's built-in checkbox/swap/toggle are styled form primitives — allowed, themed by the map above.
- Charts/motion in a DaisyUI app still follow the chart-token and ui-motion rules.

## Bad vs. Good
BAD:
```
<button class="btn bg-blue-500 text-white shadow-2xl">Submit</button>
```
GOOD:
```
/* css: @plugin "daisyui/theme" { name: "harness"; --color-primary: hsl(var(--primary));
     --color-base-100: hsl(var(--background)); --color-base-content: hsl(var(--foreground)); } */
<button class="btn btn-primary shadow-sm">Invite member</button>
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

- **CSS framework mapping:** the chrome contract is class-level, not component-level — SiteHeader/SiteFooter/ProseLayout are assembled from this framework's navbar/footer/typography classes, but every colour still resolves to the harness tokens (bridge the framework's variables to `var(--background)`, `var(--card)`, `var(--border)`, `var(--primary)` in one mapping file; never fork the palette). StatusWidget is the framework's badge/pill with token colours; FileDropzone and NotificationBell keep the same states and keyboard behaviour with the framework's dropdown/modal primitives.

## v0 Interactive & Precision Patterns (v9 — all stacks)
Checklist for every surface this stack builds:
- [ ] **BentoGrid** — marketing/feature sections use the asymmetric bento (`md:grid-cols-6`, col-span-4 + col-span-2) with interactive mini-UI previews in the cards, never static text walls or icon-feature rows.
- [ ] **CommandPalette (⌘K)** — the workspace shell exposes a `Search... ⌘K` trigger (`data-command-trigger`) with `<Kbd>` hints; Cmd+K / Ctrl+K opens the palette from anywhere; Escape closes it.
- [ ] **ResponsiveDialog** — modal forms and inspectors are Dialog on desktop (>= 768px) and a bottom Drawer/sheet with safe-area padding on mobile (< 768px). One component, two native shapes.
- [ ] **FilterBar** — data toolbars pair debounced search with Popover facet filters (count badges), removable active pills and Reset, directly above the table/list.
- [ ] **CopyButton** — every ID, token, URL and code block has copy with Copy -> Check feedback (1500ms); code samples live in a tabbed CodePreviewCard with tabular-nums line numbers.
- [ ] **Anti-slop copy** — domain-authentic microcopy only: no Lorem ipsum, John/Jane Doe, Acme Inc/Corp, test@example.com, emoji in headings/buttons/badges, generic Submit/Click here, or un-tokenized purple/cyan AI gradients (lint enforces the copy and gradient clichés).
- [ ] **PromptComposer** (AI surfaces) — auto-growing textarea (16px mobile text), attachment slot, mode pill, suggestion chips, Enter submits / Shift+Enter newline, pinned with data-sticky-composer.

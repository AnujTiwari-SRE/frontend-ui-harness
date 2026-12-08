# Stack Rules — Base UI (@base-ui/react, unstyled primitives)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Base UI v1+ provides the unstyled accessible primitives (Dialog, Popover, Menu, Select, Tabs, Tooltip, Switch, Checkbox — the Radix-shaped roles); Tailwind v4 + tokens.css provide ALL styling. If a component needs behaviour Base UI ships, use it — never hand-roll the interaction.
- Styling contract per primitive: root gets surface tokens (bg-popover, border-border, shadow-md), focus-visible gets ring-ring, data-open/data-closed states drive token transitions with --duration-fast/--ease-out. No raw palette classes, no inline style colours.
- Composition mirrors the manifest: same names/props shape as the Radix primitives in components/ui so Golden components port 1:1 (Dialog, Select, Menu, Sheet-from-Dialog, Tooltip, Toast via the Toast primitive).
- Base UI Toast: use its Toast.Provider/Viewport/Root with semantic variant classes (success/warning/destructive tokens) — same copy and live-region rules as Sonner in the other stacks.
- Forms: Base UI Field/Form primitives pair with RHF+Zod exactly as FormDialog does; Field.Error renders the destructive, aria-describedby-linked message.
- Motion: Base UI exposes data-starting-style/data-ending-style hooks — animate transform/opacity only, token durations, and honour reduced motion via the token collapse.

## Bad vs. Good
BAD:
```
<div class="fixed inset-0 bg-black/60" onClick={close}><div class="bg-white p-4">Dialog</div></div>
```
GOOD:
```
<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Portal><Dialog.Backdrop className="fixed inset-0 bg-foreground/40" />
  <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-md transition-opacity duration-150">
    <Dialog.Title className="text-lg font-semibold text-foreground">Add a customer</Dialog.Title>
  </Dialog.Popup></Dialog.Portal></Dialog.Root>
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

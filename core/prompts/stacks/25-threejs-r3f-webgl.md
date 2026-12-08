# Domain Rules — Three.js / React Three Fiber / WebGL

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Performance budget first: dpr={[1, 2]} always; target < 500k triangles and < 30 draw calls for decorative scenes; one directional + ambient light before any post-processing.
- R3F: <Canvas frameloop="demand"> for static-until-interaction scenes; invalidate() on state change instead of a perpetual loop. Pause rendering when the canvas is offscreen (IntersectionObserver / useInView) or the tab is hidden.
- Disposal is mandatory: geometries, materials and textures dispose on unmount (R3F auto-disposes primitives created in JSX; imperative assets need explicit dispose in effect cleanup).
- Reduced motion: no auto-rotation or camera drift when prefers-reduced-motion — render one composed still frame.
- Fallbacks: wrap the canvas in a WebGL support check; on failure render the token-styled CSS/static fallback (same content, no canvas). Never a blank box.
- Colours/materials read from the design tokens (read CSS variables at init) — no hex scattered through scene files; lint's raw-colour rule applies to scene code too.
- Post-processing (EffectComposer, bloom, DOF) requires an explicit perf justification in the Architect blueprint; default is none.

## Bad vs. Good
BAD:
```
<Canvas dpr={3}><mesh><boxGeometry/><meshStandardMaterial color="#ff00aa"/></mesh></Canvas> // perpetual loop, no fallback
```
GOOD:
```
<Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 1.2, 4] }}>
  <ProductModel /> {/* materials coloured from var(--chart-1)/tokens, disposed on unmount */}
</Canvas> {/* wrapped in a WebGL check with a bg-card static fallback, still frame under reduced motion */}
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

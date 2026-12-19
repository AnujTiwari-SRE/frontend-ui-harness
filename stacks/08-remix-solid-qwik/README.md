# Remix / React Router 7, Solid, Qwik — same harness, different adapter

Remix: loaders = server data, components = React rules in 02. Solid: create-solid, Kobalte primitives (Radix-equivalent), lucide-solid. Qwik: resumability — no hydration assumptions, Qwik UI (Bits-based), lucide-qwik. Tokens/policy/verification are IDENTICAL for all three.

Golden component: `see README`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

## Quick start — token wiring & layout mapping (v8)
1. Copy `core/tokens.css` into the project and load it BEFORE any component styles; map the tokens with `core/tailwind-v4-theme.css` if the stack uses Tailwind v4, or reference the CSS variables directly (`var(--card)`, `var(--border)`, `var(--primary)`).
2. Layout mapping: app surfaces = AppShell + PageHeader (+ SplitWorkspace for inspector views); public surfaces = SiteHeader + SiteFooter with a dual-theme BrandMark; legal/docs = ProseLayout (`max-w-prose`, sticky TOC); holding/denied = HoldingState (403/404/pending) with a StatusWidget pill in the footer.
3. Widgets: NotificationBell (Popover + unread badge + tabular-nums times), FileDropzone (drag-drop + validation + progress), HeroIllustration-style artwork as inline SVG with `data-illustration` and var()-only colours.
4. Keep the lint contract: semantic tokens only, Lucide icons only (no raw inline SVG icons), 5 states on every interactive surface, dvh viewport units, 16px mobile input text.

## Theme toggle (default law)

Every shell/header ships a visible light/dark toggle
(`data-theme-toggle`, `aria-pressed`, Lucide Sun/Moon naming the next
state): system preference on first load, explicit choice persisted to
localStorage (`theme`), `.dark` + `data-theme` synced on `<html>`, tokens
paired light+dark. Put this pre-paint script inline in the document
`<head>` (Remix root `links`/head, Solid `entry-server`, Qwik root) so
there is no flash of the wrong theme, then wire the button to flip
class+attribute and persist:

```html
<script>(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();</script>
```

React route: reuse stack 02 `lib/theme.tsx` + golden header toggle.
Solid/Qwik: same state shape with `createSignal`/`useSignal`, adopting
`document.documentElement.dataset.theme` on mount and following
`matchMedia("(prefers-color-scheme: dark)")` while no explicit choice is
stored. Catalogue: `sections-theme-toggle` (React) /
`adapters-theme-toggle-*`. Opt-out only via brief
`theme{mode:"single-explicit",rationale}` — never silent.

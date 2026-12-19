# Bootstrap 5 / Bulma / MUI / Ant Design / Chakra — legacy & enterprise adapters

Do NOT mix two CSS systems in one project. Bootstrap/Bulma: map CSS variables (--bs-primary etc.) to tokens.css values, forbid utility colour classes outside tokens. MUI/AntD/Chakra: feed tokens.json into createTheme/ConfigProvider/theme — semantic palette only, no per-component hex overrides. The policy, states and verification layers still apply unchanged.

Golden component: `theme mapping file`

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
localStorage (`theme`), `.dark` + `data-theme` synced on `<html>`; the
framework theme mapping (Bootstrap `data-bs-theme`, MUI/AntD/Chakra theme
objects) flips from the same state so tokens stay paired light+dark.
Pre-paint script inline in `<head>` (no flash of wrong theme):

```html
<script>(function(){try{var t=localStorage.getItem("theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.style.colorScheme=d?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})();</script>
```

Wire the button with the vanilla twin's script
(`core/components-library/vanilla/sections-theme-toggle.html`) or the
framework's state. Opt-out only via brief
`theme{mode:"single-explicit",rationale}` — never silent.

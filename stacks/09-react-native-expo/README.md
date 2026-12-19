# React Native / Expo — mobile adapter

npx create-expo-app@latest. Tokens become a TS theme object generated from tokens.json (same values). NativeWind v4 lets you keep Tailwind classes + semantic tokens. Primitives: React Native Reusables (shadcn-style), lucide-react-native. Verify on iOS + Android simulators, 390pt width is the design viewport.

Golden component: `components/GoldenCard.tsx`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

## Quick start — token wiring & layout mapping (v8)
1. Copy `core/tokens.css` into the project and load it BEFORE any component styles; map the tokens with `core/tailwind-v4-theme.css` if the stack uses Tailwind v4, or reference the CSS variables directly (`var(--card)`, `var(--border)`, `var(--primary)`).
2. Layout mapping: app surfaces = AppShell + PageHeader (+ SplitWorkspace for inspector views); public surfaces = SiteHeader + SiteFooter with a dual-theme BrandMark; legal/docs = ProseLayout (`max-w-prose`, sticky TOC); holding/denied = HoldingState (403/404/pending) with a StatusWidget pill in the footer.
3. Widgets: NotificationBell (Popover + unread badge + tabular-nums times), FileDropzone (drag-drop + validation + progress), HeroIllustration-style artwork as inline SVG with `data-illustration` and var()-only colours.
4. Keep the lint contract: semantic tokens only, Lucide icons only (no raw inline SVG icons), 5 states on every interactive surface, dvh viewport units, 16px mobile input text.

## Theme toggle (default law)

Native equivalent: a visible light/dark toggle in the app header
(`testID="theme-toggle"`, `accessibilityLabel` naming the next state,
`accessibilityState={{ selected: dark }}`, Lucide Sun/Moon via
lucide-react-native). First load follows the OS (`Appearance.getColorScheme()`
/ `useColorScheme()`), explicit choice persists (AsyncStorage key
`theme`), and the token theme object swaps light/dark values as one pair.
There is no DOM, so `data-theme-toggle`/FOUC script do not apply; the
static checker treats native targets as out of scope and verify's web
probe does not run — prove the toggle on simulator instead. Opt-out only
via brief `theme{mode:"single-explicit",rationale}` — never silent.

# Svelte 5 / SvelteKit + Tailwind + shadcn-svelte (Bits UI)

npm create svelte@latest / npx sv create ; npx shadcn-svelte@latest init. Use Bits UI primitives, lucide-svelte, svelte/motion. Never hand-roll modals.

Golden component: `src/lib/components/GoldenCard.svelte`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

## Theme toggle (default law)

`SiteHeader.svelte` ships a visible light/dark toggle (`data-theme-toggle`,
`aria-pressed`, Lucide Sun/Moon) wired to `src/lib/theme.svelte.ts`
(`initTheme()` in `src/routes/+layout.svelte`): system preference on first
load, explicit choice persisted to localStorage (`theme`), `.dark` +
`data-theme` synced on `<html>`. The pre-paint script in `src/app.html`
`<head>` applies the stored/system theme before first paint (no flash).
Opt-out only via brief `theme{mode:"single-explicit",rationale}`.

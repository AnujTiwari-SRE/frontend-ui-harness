# Astro + Tailwind (content sites, near-zero JS)

.astro files are layout shells with tokens.css + Tailwind. Hydrate islands only when needed: client:visible / client:load, React/Vue/Svelte island inside uses its stack rules above.

Golden component: `src/components/GoldenCard.astro`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

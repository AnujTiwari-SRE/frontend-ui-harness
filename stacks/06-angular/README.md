# Angular + Angular Material / Spartan UI + Tailwind

ng new app ; ng add @angular/material (or Spartan). Tokens.css goes in src/styles.css :root, Material theme mapped to tokens. Reactive Forms only, lucide-angular, never bypass DomSanitizer for icons.

Golden component: `src/app/golden-card/`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

## Theme toggle (default law)

`site-header` ships a visible light/dark toggle (`data-theme-toggle`,
`aria-pressed`, Lucide Sun/Moon) wired to `src/app/theme.service.ts`:
system preference on first load, explicit choice persisted to
localStorage (`theme`), `.dark` + `data-theme` synced on `<html>`. Put the
pre-paint script from the service header comment inline in
`src/index.html` `<head>` so first paint already carries the theme.
Opt-out only via brief `theme{mode:"single-explicit",rationale}`.

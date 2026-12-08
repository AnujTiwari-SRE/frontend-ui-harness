# Remix / React Router 7, Solid, Qwik — same harness, different adapter

Remix: loaders = server data, components = React rules in 02. Solid: create-solid, Kobalte primitives (Radix-equivalent), lucide-solid. Qwik: resumability — no hydration assumptions, Qwik UI (Bits-based), lucide-qwik. Tokens/policy/verification are IDENTICAL for all three.

Golden component: `see README`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

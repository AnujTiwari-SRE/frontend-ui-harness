# Vue 3 / Nuxt 3 + Tailwind + shadcn-vue (Reka UI)

npm create vue@latest / npx nuxi@latest init ; npm i -D tailwindcss @tailwindcss/vite ; npx shadcn-vue@latest init. SFCs give single-pass colocation like Tailwind+JSX. Use Reka primitives, lucide-vue-next, vee-validate+zod.

Golden component: `src/components/GoldenCard.vue`

Start: copy `../../core/tokens.css`, `../../core/AGENTS.md`, `../../core/DESIGN.md` into the project first. Fill DESIGN.md (Architect pass) before any feature code.

> Tokens v2 (2026-12-08 upgrade): this adapter syncs to `../../core/tokens.css` semantic names (--background, --foreground, --muted-foreground, --card, --primary, --primary-foreground, --border, --ring, status tokens). Zero raw palette colours, zero placeholder copy — same contract as stacks 01-03.

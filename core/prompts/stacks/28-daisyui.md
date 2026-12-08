# Stack Rules — DaisyUI v5 (semantic theme, no palette classes)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- DaisyUI v5 themes are CSS-first: define ONE custom theme in CSS with @plugin "daisyui/theme" whose --color-primary, --color-base-100, --color-base-content, --color-accent, --color-error etc. are set FROM the harness tokens (var references / the same HSL channels as tokens.css). Light theme on :root, dark theme under [data-theme="dark"] to match the harness toggle.
- Components use DaisyUI semantic classes only: btn btn-primary, card bg-base-100, text-base-content/70 via tokens, badge-success etc. mapped to status tokens. Raw Tailwind palette utilities (bg-blue-500) remain banned — lint enforces it.
- Radius: --radius-selector/--radius-field/--radius-box map to --radius-sm/md/lg. Depth/shadow stays at the harness's subtle shadow-sm/md.
- One primary action per view, five states, real copy — DaisyUI's defaults do not exempt any AGENTS.md rule. Loading: skeleton class; empty/error: token-styled blocks, not raw alert colours outside the theme map.
- Icons stay Lucide (lucide-react or the sprite). DaisyUI's built-in checkbox/swap/toggle are styled form primitives — allowed, themed by the map above.
- Charts/motion in a DaisyUI app still follow the chart-token and ui-motion rules.

## Bad vs. Good
BAD:
```
<button class="btn bg-blue-500 text-white shadow-2xl">Submit</button>
```
GOOD:
```
/* css: @plugin "daisyui/theme" { name: "harness"; --color-primary: hsl(var(--primary));
     --color-base-100: hsl(var(--background)); --color-base-content: hsl(var(--foreground)); } */
<button class="btn btn-primary shadow-sm">Invite member</button>
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.

# Stack Rules — Mantine (theme mapped from tokens.css)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Mantine is the component system; tokens.css is still the single source of truth. Build the theme ONCE with createTheme in theme.ts, reading every colour from the CSS variables — components consume Mantine props, the theme consumes tokens.
- Map: primaryColor -> a custom color tuple derived from --primary; surface/card/popover -> Mantine's dark/light paper + tokens via CSSVariablesResolver so [data-theme="dark"] flips with the same .dark class as every other stack.
- Use CSSVariablesResolver to expose --mantine-* bridges to --background/--card/--border/--ring; radius scale maps to --radius-sm/md/lg; fontFamily to --font-sans, fontFamilyMonospace to --font-mono.
- Never use Mantine's raw palette names (blue.6, gray.5) in components — that is the palette-class violation in Mantine clothing. Semantic props (c="dimmed", variant="filled" on the primary action) only.
- Charts inside Mantine apps still use var(--chart-1..5); motion uses --duration-*/--ease-* tokens in transition props.
- Forms: Mantine form or RHF — one per app, decided in the blueprint; tables follow the same density/empty-state rules as DataTable.

## Bad vs. Good
BAD:
```
<Button color="blue.6" style={{ borderRadius: 13, marginTop: 37 }}>Submit</Button>
```
GOOD:
```
// theme.ts (once): createTheme({ primaryColor: "brand", colors: { brand: tokenTuple("--primary") },
//   cssVariablesResolver: () => ({ variables: { "--mantine-color-body": "hsl(var(--background))" } }) })
<Button variant="filled" radius="md" mt="md">Invite member</Button>
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.

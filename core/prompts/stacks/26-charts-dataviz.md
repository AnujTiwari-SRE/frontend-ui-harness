# Domain Rules — Charts & Data Visualization (Recharts, ECharts, Chart.js)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- One chart library per project (manifest decides: Recharts v3 default for React). Series colours ONLY from var(--chart-1..5) in token order; grid/axis from var(--border) and muted-foreground. Lint flags hex/rgb in stroke/fill props.
- Every chart: explicit size (min-height/aspect on the container), a text summary or aria-label of the trend, tabular-nums for figures, and a data-table or summary equivalent for screen-reader and keyboard users.
- Recharts v3: pass colours as stroke="var(--chart-1)" / fill="var(--chart-1)" (tokens hold full colour values for this). ChartContainer/ChartTooltip from components/ui/chart.tsx; isAnimationActive follows useReducedMotion.
- ECharts: build option objects from a token-reading helper (getComputedStyle on :root), theme re-init on dark toggle; never duplicate the palette in JS literals.
- Chart.js: register a token theme plugin; defaults.font and grid colours come from tokens at init and on theme change.
- No rainbow pies (<= 4 slices, parts-to-whole only), no dual-axis charts without a blueprint justification, no 3D charts, ever.
- Empty/loading/error states apply to charts exactly like tables: skeleton block, empty message, retry.

## Bad vs. Good
BAD:
```
<BarChart data={d}><Bar dataKey="a" fill="#3b82f6"/><Bar dataKey="b" fill="#f97316"/></BarChart>
```
GOOD:
```
<ChartContainer config={config} className="min-h-[240px]">
  <BarChart data={rows} aria-label="Weekly collections by plan, Growth leading">
    <CartesianGrid stroke="var(--border)" /><XAxis tick={{ fill: "var(--muted-foreground)" }} />
    <Bar dataKey="growth" fill="var(--chart-1)" /><Bar dataKey="scale" fill="var(--chart-2)" />
    <ChartTooltip content={<ChartTooltipContent />} /></BarChart></ChartContainer>
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.

# Stack Rules — TanStack Start (file-based routing + server functions)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Routes live in src/routes/ (file-based). __root.tsx owns the document shell, theme pre-paint script and MotionConfig; index routes stay thin and compose Golden components.
- Data: loaders for reads, createServerFn for mutations/actions. Never fetch in useEffect for data a loader can own. Loader data is hydration-safe — no window/localStorage during loader or first render.
- Server functions validate input with Zod v4 at the boundary; errors return typed results the UI renders as the error state (never a swallowed catch).
- Styling: Tailwind v4 + tokens.css exactly as the React starter (src/tokens.css is a copy of core). Primitives come from components/ui — Radix + Sonner, same manifest.
- Motion/charts/forms/grids follow the shared contracts: MotionPrimitives + ui-motion skill, ChartCard with var(--chart-*), RHF+Zod FormDialog, TanStack Table DataTable.
- Deployment: Vite build; Cloudflare Workers/Pages or Node — keep server code in *.server.* modules / createServerFn files so client bundles never import server-only code.
- Dev-only react-grab stays behind the DEV guard in the root shell.

## Bad vs. Good
BAD:
```
<button className="bg-blue-500 transition-all" onClick={fetchInEffect}>Load</button>
```
GOOD:
```
export const Route = createFileRoute("/")({ loader: () => listInvoices(), component: Page })
// Page composes <AppShell><ChartCard/><DataTable rows={Route.useLoaderData()}/></AppShell> with token classes only
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.

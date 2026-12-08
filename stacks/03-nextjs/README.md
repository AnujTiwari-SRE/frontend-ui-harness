# Next.js App Router starter (runnable)

Run: `bun install && bun run dev`. Build: `bun run build`.
Boundaries: `app/page.tsx` and `app/layout.tsx` are Server Components; `components/golden/AppShell.tsx`, `DataTable.tsx`, `FormDialog.tsx` and `components/InvoiceSection.tsx` are Client Components ('use client'). Theme is hydration-safe: pre-paint inline script in layout + suppressHydrationWarning, persisted to localStorage. Tokens: `app/tokens.css` = copy of `../../core/tokens.css`, mapping in `app/globals.css`.

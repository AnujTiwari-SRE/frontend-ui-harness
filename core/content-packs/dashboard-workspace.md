# Content Pack — Dashboard / Workspace
> **v20.6:** this pack is a MENU, not a fixed recipe — delete/reorder sections per brief.composition; bento/pricing/FAQ are optional; frameless/hairline sections and component-less typographic sections are lawful; theme-null is fine when character is classified.

Surface classes: `dashboard`, `workspace` · Roll: `--surface dashboard`
(L8 only, Tier-0 voices). Blueprint 01/07/15/16 are the layout contracts.
Honesty contract: `core/references/prompt-repair-and-content-packs.md` §4.
A dashboard's sample data is *demo data*: it must look like the user's real
workload shape, and it must never be mistaken for their actual numbers.

## Who / primary action (defaults when the prompt is silent)

- Audience: the operator who lives in this screen daily. Name the role and
  the recurring job ("support lead triaging overnight tickets").
- Primary action: the core task loop (triage, approve, resolve, ship) —
  ask-worthy only when task-queue vs overview home changes the IA;
  default: **task queue first**, overview second. "Dashboard" alone in a
  prompt means: queue + key numbers + recent activity, in that priority.
- Density: high, keyboard-first, zero decorative motion (Tier 0).

## Section recipe (the L8 workspace)

1. **AppShell** — brand/user/nav via props (neutral defaults; the user's
   product name when known, sample name badged in the ledger when not).
2. **PageHeader** — title, date/range control, the one primary action.
3. **Metric row** — 3–4 KPIs with deltas and sparklines. Sample values
   badged at region level; labels must be the domain's real nouns.
4. **Main region** — table/list of work items (sortable, filterable,
   paginated) + inspector rail (detail of the selected item).
5. **Activity / alerts rail** — recent events, failures first.
6. **States** — loading skeletons geometry-matched, empty (first-run vs
   filtered-to-zero are different states), error with retry, partial data.

## Copy patterns

- KPI label: domain noun + unit + window ("Invoices overdue · 7d"), delta
  with direction and comparison ("+3 vs last week"). Never "Total Revenue"
  with no window.
- Table columns: the fields the operator scans by (id, owner, status, age,
  amount) — mono/`tabular-nums` for ids and numbers.
- Empty state: what belongs here + the action that creates it ("No
  approvals waiting. New requests land here as they arrive.").
- Alerts: what happened, to what, since when, next action. No "Something
  went wrong" without a noun.

## Sample-data shapes (the workload must stress the UI)

- Rows: 12–25 items. Fields per domain, always including: `id` (realistic
  format), `title/name` (one very long, one very short), `owner` (6–10
  distinct people), `status` (full status set, uneven distribution — mostly
  healthy, 1–3 failing), `age/timestamp` (minutes to weeks), `amount/count`
  (wide range, one outlier).
- Chart series: 7–30 points, two series max by default, a visible dip or
  spike with an annotation the operator would care about. Flat lines and
  perfect growth curves read as fake.
- Names: plausible people/companies as sample data, region-badged. Never
  reuse a real customer's name from memory/context as demo data.
- Include: one item in error state, one unassigned, one stale (>7d).

## Proof / trust in a workspace

Trust here is operational, not marketing: data freshness ("Updated 2 min
ago" — only if true of the sample, else omit), audit trail, undo,
permission states. A fake "live" indicator on sample data is invented
proof; label demo data as demo in the region badge instead.

## Never invent (as real)

The user's actual metrics, customers, revenue, team members, or activity.
Sample workload is fine and necessary — badged, ledgered, and shaped like
the real thing so swapping in real data is a data change, not a redesign.

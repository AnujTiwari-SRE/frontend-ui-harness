# Blueprint 38: Developer-Tool Operations Board (CI / review / runner console)

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "CI board", "pipeline console", "build dashboard",
  "code review surface", "runner fleet", "devtool admin",
  "redesign our product board", any data-dense developer-tool
  app shell whose primary objects are jobs, pipelines, findings,
  logs, queues or machines.
- Page blueprint (counts as the 1 page/workspace slot). Pairs with
  Baseline 00, 14 (command palette), 15 (table + filter), 17
  (audit timeline), 20 (shell), 23 (terminal/diff), 31 (approval
  pipeline). Blueprint 01 is for metrics SaaS; when the product's
  headline object is a run/finding/log, 38 wins over 01.

## 2. The Board Idea — status is the material
- A devtool board is not a marketing page with tables. Its beauty
  comes from **state legibility at density**: one glance answers
  what is running, what failed, what needs a human, what is safe.
- One **status language** everywhere: a fixed token set
  (queued/running/success/failure/infra/manual/skipped/blocked/
  quarantined/superseded) with one colour + one glyph + one label
  per state, identical in tables, DAG nodes, badges, timelines
  and insights. Never invent a second colour for the same state
  on another page. Status colour is data, not decoration: it
  never paints chrome, buttons or backgrounds beyond tint pills
  and thin state rails.
- Brand colour is rationed to identity moments: wordmark, active
  nav rail, primary action, focus ring, the one hero number per
  page. If everything is brand-coloured, status stops reading.

## 3. App-Shell Composition (not a card grid)
- Shell: slim left rail (icon + label, collapsible) or top bar
  for ≤9 sections; persistent status strip (fleet health, queue
  depth, version/pin) always visible; theme toggle in shell
  (14d). Content max-width is the app container; dense pages may
  go full-bleed with gutters — never stretch prose.
- Every section gets a **unique motif** (anti-repeat law): e.g.
  Jobs = live stream rows + log well; Pipelines = DAG canvas;
  Reviews = findings ledger; Runners = fleet heartbeat grid;
  Insights = measured-numbers wall; Audit = actor timeline.
  Same table in nine colours is a failure.
- Frameless first even when dense: hairline row separators,
  state rails, and whitespace group data; boxes only where a
  boundary is semantic (DAG node, log well, finding, dialog).
  Box budget still measured (14c); workspace exemption is not a
  licence for card grids.

## 4. DAG / Pipeline Canvas
- Dependency columns left→right, nodes are compact state cards
  (name, state rail, duration, attempt), edges drawn (SVG) or
  implied by column + needs labels — never a plain list called
  a DAG. Matrix legs fan out visibly; manual gates are a
  distinct node kind with the Run action on the node;
  quarantined/absorbed failures carry their badge on the node,
  never hidden. Blocked/skipped nodes stay visible, muted.
- Canvas scrolls horizontally inside its own shell on small
  screens; nodes never shrink below readable (≥44px targets).

## 5. Log & Terminal Surfaces
- Log well: darkest surface on the page, mono 12–13px, timestamp
  gutter, stream colours (stdout neutral, stderr tinted, runner
  meta muted), search with match count, follow/pause control,
  gap markers explicit. Logs are evidence: never truncate
  silently, never recolour errors away.

## 6. Findings / Review Surface (headline, not log viewer)
- Findings are the product's claim to trust: severity rail,
  evidence block verbatim, suggestion, fix-verified and
  model-only labels always visible, context-only segregated.
  No approve/reject affordance unless the product truly has
  one; never upgrade a capped finding visually. Summary first,
  ledger second, raw document last.

## 7. Dense Data Rules
- Tables: 40–48px rows, sticky header, tabular-nums everywhere,
  IDs/commits mono + copy affordance, right-aligned numbers,
  filter bar above (15), row click opens detail — hover never
  the only path. Numbers carry denominators/shares where a raw
  count could mislead (e.g. tag-only share, cache hit rate).
- Insights pages show measured numbers with their windows and
  honest empty states ("no evidence yet" ≠ 0%).

## 8. Anti-Patterns & Verification Gate
- NEVER a marketing hero inside a product board.
- NEVER status colours as decoration; NEVER two colours one state.
- NEVER nine identical tables; NEVER a DAG that is a list.
- NEVER secrets values in UI — names/scopes only, stated.
- NEVER sample/demo data unlabelled in a preview.
- Verified by: theme toggle both modes AA, responsive matrix
  (14e) incl. DAG scroll shell at 320, status-token audit
  (one colour per state across sections), box budget, keyboard
  path through nav/table/gate actions.

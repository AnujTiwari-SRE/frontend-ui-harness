# Blueprint 09: Linear-Style Issue Tracker & Kanban Board

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "kanban", "board", "issue tracker", "project tracker", "task board", "sprint", "Linear-style", "Trello-style".
- Pairs with Baseline 00 (always), plus 15 (filter bar + list mode), 19 (issue inspector sheet), 25 (states).

## 2. Default Theme, Surface Ladder & Color Allocation
- Inherits the app theme. Board canvas on `--background`; lanes on `bg-surface/60 border-border/60`; cards on `--card`.
- Priority and status are icon + tint-pill language only. Rainbow full-card priority backgrounds are banned.
- The single primary is the "New issue" CTA; drag-over lane highlight uses `bg-primary-subtle/50` with a `border-primary-border` dashed edge.

## 3. Typography, Hierarchy & Concentric Geometry
- Issue IDs are `font-mono text-xs text-muted-foreground` (ENG-204); card titles `text-sm font-medium line-clamp-2` with `min-w-0`.
- Lane counts and due dates are `tabular-nums`; lane titles `text-sm font-medium`; group headers in list mode 16px semibold.
- Concentric: lanes `rounded-xl p-2.5` → cards `rounded-lg`; inspector sheet sections use `rounded-xl` wells inside.

## 4. Exact Layout Architecture & Spatial Rhythm
- Header: sticky PageHeader with breadcrumb, Board | List segmented switcher, FilterBar, and "New issue" CTA (keyboard `C`).
- Board: `flex gap-4 overflow-x-auto p-5 items-start h-[calc(100dvh-7rem)]` — horizontal scrolling lives ONLY inside this container; the page itself never scrolls sideways.
- Lanes: fixed `w-[304px] shrink-0 flex flex-col max-h-full`; lane card list scrolls vertically inside the lane.
- List mode: grouped collapsible status sections with 44px single-line rows.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Lane header: status icon + title + `tabular-nums` count pill + `+` quick-add icon button (`aria-label="Add issue to <lane>"`).
- Card: `rounded-lg border bg-card p-3.5 space-y-2.5 shadow-xs hover:border-border-strong cursor-pointer` — ID row (mono ID + priority icon), title, label chips row, bottom row (due date with calendar icon + size-6 assignee avatar).
- Quick-add: inline card editor at the lane top/bottom with Enter to create, Escape to cancel.
- Inspector: right Sheet `w-full sm:max-w-lg` — InlineEditableText title, markdown description, Blueprint 13 dropdowns for status/priority/assignee, activity mini-timeline, bottom comment composer (pinned, safe-area aware).
- Drag: cards lift with `shadow-md` + 1.02 scale (transform only), lane insertion indicator is a 2px `bg-primary` line.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Cards are focusable buttons; Enter/Space opens the inspector; arrow keys move between cards in a lane.
- Keyboard move alternative: with a card focused, `Ctrl/Cmd + ArrowLeft/Right` moves it between lanes (announced via `aria-live`).
- `C` creates an issue when not typing in a field; `/` focuses board search/filter.
- Drag uses pointer events with a 4px activation threshold so clicks never start drags; transitions 150ms transform/opacity only.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 4–5 lanes (Backlog, To Do, In Progress, In Review, Done) with 3–6 realistic issues each, mixed priorities and assignees.
- Loading: lane skeletons with 3 ghost cards per lane at final card height.
- Empty: an empty lane shows a dashed drop well ("Drop issues here" muted microcopy); a board with zero issues shows the 3-part empty state with "Create first issue".
- Error: board load failure = tinted panel with Retry; a failed card move snaps back and toasts the reason (Blueprint 21).
- Mobile: lanes become a swipeable single-lane view with a lane switcher pill bar; targets ≥ 40px; inspector is full-screen.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER rainbow priority card fills → ALWAYS icon + tint language.
- NEVER page-level horizontal overflow → ALWAYS the board scroll container (verify.mjs overflow audit).
- NEVER mouse-only drag → ALWAYS the keyboard move contract.
- NEVER cards without ID, title clamp, and assignee/date row → ALWAYS the full card anatomy.
- NEVER a modal for issue detail → ALWAYS the slide-over Sheet so board context survives.
- Verified by: lint-ui PASS; verify.mjs overflow = 0 at 390px and 1440px, tap targets PASS.
- NEVER lanes that resize as cards are added → ALWAYS fixed 304px lanes with internal vertical scroll.
- NEVER issue cards that open a full page → ALWAYS the slide-over inspector so the board context survives.
- Cross-references: filter bar and list mode in Blueprint 15, sheet mechanics in 19, states in 25.
- Delivery check: move a card between lanes with keyboard only (Ctrl/Cmd + arrows) and confirm the aria-live announcement.
- Delivery check: open the board at 390px; page-level horizontal scroll must be zero outside the lane container.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

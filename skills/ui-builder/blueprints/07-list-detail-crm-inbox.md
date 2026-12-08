# Blueprint 07: Master-Detail Split View, CRM & Support Inbox

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "inbox", "CRM", "list-detail", "master-detail", "support queue", "email client", "ticket view", "customers page".
- Any screen where a scannable list drives a detail pane: customers, tickets, conversations, orders.
- Pairs with Baseline 00 (always), plus 15 (filter bar), 17 (thread timeline), 20 (shell navigation).

## 2. Default Theme, Surface Ladder & Color Allocation
- Inherits the app theme. List pane on `bg-surface/40` with a `border-r`; detail pane on `--background`; active row `--elevated` + 2px left `--primary` bar.
- Unread indicator is an 8px `--primary` dot; status badges are tint pills; priority uses icon + tint, never full-row color.
- The reply composer sits on `--card` with a top hairline — visually anchored, never floating over content.

## 3. Typography, Hierarchy & Concentric Geometry
- Row titles `text-sm font-medium truncate min-w-0`; previews `text-sm text-muted-foreground truncate`; timestamps `text-xs tabular-nums text-muted-foreground` right-aligned and never pushed off-screen.
- Detail title: InlineEditableText at 18px semibold; metadata labels 11px uppercase micro-labels with `text-sm` values.
- Concentric: rows are flat list items (no nested cards); the composer well is `rounded-xl` inside the `p-4` footer zone if floated, or flush `border-t` if pinned.

## 4. Exact Layout Architecture & Spatial Rhythm
- Frame: `h-[calc(100dvh-3.5rem)] grid grid-cols-1 md:grid-cols-[360px_minmax(0,1fr)]`, both panes `min-h-0` with independent `overflow-y-auto` regions. Full-page scrolling that loses list position is banned.
- List pane: `border-r bg-surface/40 flex flex-col min-h-0` — sticky search + filter tabs, then the scrollable row list.
- Detail pane: `flex flex-col min-h-0 bg-background` — sticky record header, metadata bar, tabs, scrollable body, pinned composer (`shrink-0`).
- Mobile (< 768px): selecting a row swaps to the detail view with a sticky "Back to list" header; the list keeps its scroll position on return.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Filter tabs: All | Unread | Priority as a concentric segmented control with `tabular-nums` counts.
- Row anatomy (`p-4 border-b border-border/60 cursor-pointer`): unread dot + title row (title + timestamp), 1-line preview, badge row (status pill + channel/assignee micro-labels).
- Record header: inline-editable title, Blueprint 13 status select, assignee avatar (Blueprint 30), overflow menu (Blueprint 20 menu pattern).
- Metadata bar: `grid-cols-2 sm:grid-cols-3 gap-4` of label/value pairs (Created, Source, SLA, Region) with mono values where apt.
- Tabs: Overview | Timeline | Attachments (concentric segmented or underline tabs); Timeline tab uses Blueprint 17 anatomy; thread body uses message rows with avatar, name, `tabular-nums` time, prose body.
- Composer: textarea (`text-base md:text-sm`, auto-grow to `max-h-40`) + attach button + Send primary; Enter sends, Shift+Enter newline (configurable, hint shown).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- List navigation: ArrowUp/ArrowDown or J/K moves the active row; Enter opens; the active row is scrolled into view (`scrollIntoView({ block: "nearest" })`).
- Focus order: search → tabs → list → detail header → body → composer. Escape in the composer returns focus to the active row.
- Row hover reveals quick actions (assign, snooze) at the row's right edge; actions are also in the row's context menu for keyboard users.
- Transitions 150ms color/background only; view swap on mobile uses a 180ms opacity/translate, disabled under reduced motion.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 12+ plausible conversations/customers with mixed statuses, channels, and relative times.
- Loading: skeleton rows (avatar circle + two bars) matched to row height; detail skeleton mirrors header + body blocks.
- Empty: zero-result filter state with icon disc + "No conversations match" + "Reset filters" CTA; a genuinely empty inbox celebrates ("You're all caught up") with the same anatomy.
- Error: list load failure = tinted panel with Retry inside the list pane; detail failure leaves the list fully usable.
- Mobile: single-pane swap pattern; composer pinned with safe-area padding; targets ≥ 40px; search input 16px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER full-page scroll for split views → ALWAYS independent pane scrolling with `min-h-0`.
- NEVER timestamps pushed off by long titles → ALWAYS `truncate min-w-0` title + fixed timestamp slot.
- NEVER color-flooded priority rows → ALWAYS icon + tint pill.
- NEVER losing list position after viewing a detail → ALWAYS preserved scroll + active row.
- NEVER a composer inside the scroll region → ALWAYS a pinned `shrink-0` sibling.
- Verified by: verify.mjs composer-clipping spatial audit, overflow audit at 390px, lint-ui PASS.
- NEVER a detail pane that resets the list scroll → ALWAYS preserved scroll position and active row on return (mobile) and on selection (desktop).
- NEVER previews that wrap to two lines and grow row height → ALWAYS single-line truncation with fixed row geometry.
- Cross-references: filter bar in Blueprint 15, thread timeline in 17, presence avatars in 30, shell in 20.
- Delivery check: open 5 different rows with J/K navigation; the list must not jump and the composer must stay pinned.
- Delivery check: filter to zero results, reset, and confirm the previously active row is restored.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.

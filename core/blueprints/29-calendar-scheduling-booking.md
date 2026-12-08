# Blueprint 29: Calendar Pickers, Date Ranges & Booking Grids

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "calendar", "date picker", "date range", "scheduling", "booking", "time slots", "appointment".
- Three variants sharing one calendar core: single-date popover, analytics range picker (with presets), and booking grid (calendar + time slots).
- Pairs with Baseline 00 (always), plus 13 (timezone select), 18 (booking form fields), 19 (popover/sheet presentation).

## 2. Default Theme, Surface Ladder & Color Allocation
- Popover on `--popover` with `shadow-lg`; day hover `--elevated`; in-range days `--primary-subtle`; selected day `--primary` fill with `--primary-foreground` text (the one solid primary block allowed — it is 36px, not a surface).
- Today is marked with a `ring-1 ring-primary/60` outline, never a fill, so today + selected can coexist.
- Disabled/outside days fade via opacity on muted text — no separate gray palette.

## 3. Typography, Hierarchy & Concentric Geometry
- Month label `text-sm font-semibold`; weekday headers 11px uppercase muted; day numbers `text-sm tabular-nums`.
- Time-slot pills: `tabular-nums` labels ("09:30 AM"); preset rail items `text-sm`.
- Concentric: popover `rounded-xl p-4` → day cells `rounded-lg`; booking panel `rounded-xl` → slot pills `rounded-full`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Calendar popover: `rounded-xl border bg-popover p-4 shadow-lg` — month bar (`flex items-center justify-between mb-3`) → weekday header (7-col grid) → day grid (7-col, `gap-0.5`).
- Day cells: `size-9 rounded-lg` buttons, centered numbers.
- Range variant: left preset rail (Today, Last 7d, Last 30d, Quarter to date, Custom) + dual months side-by-side at `md:grid-cols-2`; footer with selected-range summary + Apply/Clear.
- Booking variant: calendar left, right column = scrollable time-slot pill list for the chosen day + Blueprint 13 timezone select below; confirm summary card under both.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Month bar: label ("December 2026") + Prev/Next `size-8 rounded-lg` outline icon buttons; month/year jump via Blueprint 13 select in the booking variant.
- Day states: default; hover `bg-elevated`; today ring; selected fill; in-range subtle (range variant, with rounded ends on the range edges); outside-month `text-muted-foreground/40`; disabled `opacity-35 cursor-not-allowed`.
- Slot pills: available = outline pill; selected = primary fill; taken = muted with strikethrough label + `aria-disabled`; the list shows the day's full schedule in `tabular-nums` order.
- Trigger field (form usage): Blueprint 18 input anatomy with a Calendar icon right; value formatted per locale with `tabular-nums` ("09 Dec 2026").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Grid semantics: `role="grid"` with `role="gridcell"` days, or the react-day-picker equivalent; roving tabindex on the focused day.
- Keys: arrows move by day/week; PageUp/PageDown change month (Shift = year); Home/End go to week start/end; Enter/Space select; Escape closes and refocuses the trigger.
- Range selection: first click sets start (announced), second sets end; hover previews the range subtly before commit; keyboard range uses Shift+arrows after the start is set.
- Month transitions: 150ms opacity fade of the grid only; no sliding month carousels.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: current month with today marked, a plausible selected date/range, and booked slots shown as taken.
- Loading: availability fetch shows slot pills as skeletons; the calendar grid itself is instant (dates are local data).
- Empty: a day with no slots shows "No availability" + "Try the next day" action in the slot column.
- Error: availability failure = tint row in the slot column with Retry; date selection remains usable.
- Mobile: popover becomes a Blueprint 19 bottom sheet; dual months stack vertically; day cells grow to `size-10` (≥ 40px targets); slot pills wrap in a 2-col grid.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a native `<input type="date">` as the visual picker → ALWAYS this calendar (native input allowed only as a hidden form value).
- NEVER today and selected sharing one style → ALWAYS ring vs fill distinction.
- NEVER mouse-only date entry → ALWAYS the full grid keyboard contract + a typeable field option.
- NEVER slot lists without taken-state language → ALWAYS the three pill states.
- NEVER month carousels with layout animation → ALWAYS the opacity fade.
- Verified by: lint-ui PASS; verify.mjs dialog smoke on the picker, tap-target audit on day cells (mobile sheet variant).
- NEVER free-text date fields without a parser and an error state → ALWAYS typed entry validates against the same rules as the grid.
- NEVER time zones shown as raw offsets only → ALWAYS named zones (Asia/Kolkata) with the offset as secondary text.
- Cross-references: select mechanics in Blueprint 13, form wiring in 18, sheet presentation in 19.
- Delivery check: book the last slot of a day, then re-open; it must render as taken without a refresh race.
- Delivery check: complete a booking with keyboard only, including month navigation via PageUp/PageDown.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

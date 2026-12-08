# Blueprint 18: High-Craft Forms, Validation & Steppers

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "form", "validation", "signup form", "checkout form", "stepper", "multi-step", "wizard fields" — and inside Blueprints 04, 05, 06, 11, 29 wherever input is collected.
- Pairs with Baseline 00 (always), plus 13 (selects inside forms), 19 (forms in dialogs), 21 (submit feedback toasts).

## 2. Default Theme, Surface Ladder & Color Allocation
- Fields on `--background` (or `--card` inside dialogs) with `--input` borders; focus ring `--ring`.
- Invalid: `border-destructive` + `focus-visible:ring-destructive/40` + destructive helper text with an alert icon — the field tints, the form never floods.
- Stepper states: Completed = success tint pair; Active = `--primary` fill; Locked = `--surface` + muted text.

## 3. Typography, Hierarchy & Concentric Geometry
- Labels: `text-sm font-medium`; required marker is a subtle `*` in muted or an "Optional" badge (pick one convention per product); helpers `text-xs text-muted-foreground`; errors `text-xs text-destructive`.
- Stepper numerals: `text-xs font-semibold tabular-nums` inside `size-7` circles.
- Concentric: inputs `rounded-lg`; grouped input addons share the input radius with squared inner edges; form cards `rounded-xl`/`rounded-2xl` per context.

## 4. Exact Layout Architecture & Spatial Rhythm
- Field rhythm: `space-y-5` between fields; `space-y-1.5` between label and control; helper/error line directly under the control with `mt-1.5`.
- Controls: `text-base md:text-sm h-10 md:h-9 rounded-lg border-input bg-background px-3` for Input, Select trigger, and combobox; Textarea `min-h-20` with the same padding language.
- Two-column rows allowed only for genuinely paired short fields (First/Last name, City/PIN) via `grid-cols-2 gap-4`; everything else stacks.
- Submit row: right-aligned on desktop dialogs, full-width stacked on mobile (Blueprint 19 footer rules).

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Field anatomy: Label (+ optional badge) → control → helper OR error line (icon + one crisp sentence naming the fix, e.g. "Use at least 12 characters", never "Invalid input").
- Password fields: show/hide toggle button with `aria-label`; strength shown as a segmented meter (token colors) + one-line guidance.
- Checkbox/radio rows: full-row click targets (`flex gap-3 p-3 rounded-lg border` cards for rich options; plain rows for simple toggles), `min-h-10` on mobile.
- Pending submit: button disables, label swaps to spinner + verb phrase ("Saving workspace...", "Creating key..."); the form region gets `aria-busy="true"`.
- Steppers (horizontal and vertical share states): node circle + label + optional description; connector rail 1px (`bg-border`, filled `--success` up to the active node).
  - Completed: `bg-success-subtle border-success-border text-success` + Check icon.
  - Active: `bg-primary text-primary-foreground ring-4 ring-primary-subtle`.
  - Locked/Upcoming: `bg-surface border-border text-muted-foreground`; locked steps show a Lock micro-icon or dimmed `opacity-60` body with an unlock hint line.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Validation timing: on blur for touched fields, on submit for the whole form; errors clear live as the user fixes the field.
- ARIA: `aria-invalid="true"` on invalid controls; `aria-describedby` points to the error/helper element id; on submit failure, focus moves to the first invalid field and a summary `role="alert"` line names the count ("2 fields need attention").
- Steppers: completed steps are buttons (revisit); active step is `aria-current="step"`; locked steps are disabled with the hint as their description.
- Enter submits single-purpose forms; in multi-field forms Enter submits only from the final field or via the submit button (no accidental submits from selects).

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: prefilled plausible values where safe (workspace name suggestion, detected timezone in the select).
- Loading: initial form load uses field-shaped skeletons; submit pending per Section 5.
- Empty: a form section with no dynamic options (e.g., no teams to invite) shows an inline muted note + skip path, not a dead control.
- Error: server failure = tinted AlertSurface at the form top with Retry; user input is NEVER cleared on failure.
- Mobile: all controls `text-base` (16px, no iOS zoom), `h-10` minimum, labels stay above controls (never floating labels), steppers compress to node + short label.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `alert()` or toast-only validation → ALWAYS inline field errors + summary.
- NEVER clearing user input on error → ALWAYS preserve and mark.
- NEVER vague errors ("Invalid") → ALWAYS fix-naming sentences.
- NEVER native `<select>` in forms → ALWAYS Blueprint 13 (lint raw-select rule).
- NEVER 12px mobile inputs → ALWAYS `text-base md:text-sm` (verify.mjs input-font audit).
- NEVER steppers as bare numbered text → ALWAYS the 3-state node anatomy.
- Verified by: lint-ui PASS; verify.mjs mobile input font ≥ 16px, tap targets PASS.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.

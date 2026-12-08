# Blueprint 05: Split-Screen Auth & Multi-Step Onboarding Wizard

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "login", "sign in", "sign up", "register", "auth", "onboarding", "wizard", "get started", "create workspace".
- Covers both the split-screen auth screen and the post-signup multi-step onboarding wizard.
- Pairs with Baseline 00 (always), plus 18 (forms & steppers), 19 (dialogs where used), 25 (states).

## 2. Default Theme, Surface Ladder & Color Allocation
- Inherits the product theme; the branded canvas pane sits on `--surface` with a `--border` right edge, the form pane on `--background`.
- Selected option tiles: `border-primary bg-primary-subtle ring-1 ring-primary/30`; unselected: `border-border` with `hover:border-border-strong`.
- Errors are destructive tint text + border on the field (Blueprint 18), never a solid red banner; OAuth buttons are neutral outline.

## 3. Typography, Hierarchy & Concentric Geometry
- Auth H1: 24px–30px display semibold `tracking-[-0.02em]`; switch link `text-sm text-muted-foreground` with a primary-colored action word.
- Wizard step labels 13px medium; tile titles `text-sm font-medium`; tile descriptions `text-sm text-muted-foreground`.
- Concentric: tiles `rounded-xl` with inner icon wells `rounded-lg`; the wizard card `rounded-2xl p-6 sm:p-8` with inner tiles `rounded-xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Split auth: `min-h-dvh grid grid-cols-1 lg:grid-cols-[1fr_500px]`. Left canvas `hidden lg:flex flex-col justify-between p-10 bg-surface border-r`. Right pane `flex items-center justify-center p-6 sm:p-10` with a `max-w-sm w-full space-y-6` form column.
- Onboarding wizard: `max-w-xl mx-auto py-12 px-4` — horizontal progress stepper on top, card below, footer actions inside the card flow.
- `min-h-screen` is banned; the layout uses `min-h-dvh` so mobile browser chrome never clips the form.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Left canvas: BrandMark top; middle = HeroIllustration or a live miniature product card; bottom = verified customer quote with name, role, and one `tabular-nums` metric.
- Form order: H1 + switch link → OAuth buttons (`h-10 w-full` outline, clean brand glyphs) → hairline divider with "or continue with email" → email field → password field with show/hide toggle (`aria-label="Show password"`) → submit.
- Fields follow Blueprint 18: label `space-y-1.5`, helper/error line with icon, `aria-invalid` + `aria-describedby` wiring.
- Submit button: full-width primary `h-10`; pending state swaps label to a spinner + verb ("Creating workspace...").
- Wizard tiles: rich selectable options (icon disc + title + description + selected check indicator at the top-right corner).
- Wizard footer: Back (ghost), "Skip for now" (subtle, only where skipping is safe), Continue (primary). Progress stepper per Blueprint 18 (numbered nodes, completed = success tint + Check).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Full keyboard path: OAuth → fields → submit; Enter submits from any field; the password toggle is a real button, not a clickable icon span.
- Tiles are radio-group semantics (`role="radiogroup"` / native radios visually hidden): arrow keys move, Space selects.
- Focus lands on the first field on load (desktop only); on error, focus moves to the first invalid field and the error is announced (`aria-live` via the field's describedby).
- Transitions 150ms; tile selection uses border/background color transitions only.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: prefilled plausible workspace name suggestion; password strength hint as muted helper text.
- Loading: submit pending state; OAuth pending disables the whole form region with `aria-busy`.
- Empty: not applicable to auth itself; the wizard's invite step ships with an explicit "No teammates yet — skip" empty path.
- Error: wrong-credentials = tinted AlertSurface above the form with a plain-English message and no field clearing; field errors inline per Blueprint 18. Browser `alert()` is banned.
- Mobile: canvas pane hides; form is full-width with 16px inputs (no Safari zoom), ≥ 40px targets, safe-area bottom padding.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `min-h-screen` → ALWAYS `min-h-dvh` (lint dvh rule).
- NEVER browser `alert()` errors → ALWAYS inline + tinted surfaces.
- NEVER 12px mobile inputs → ALWAYS `text-base md:text-sm` (verify.mjs input-font audit ≥ 16px on mobile).
- NEVER a wizard without a visible progress stepper and a Back path → ALWAYS Blueprint 18 stepper anatomy.
- NEVER clearing the form on a failed submit → ALWAYS preserve input, mark fields, move focus.
- Verified by: lint-ui PASS; verify.mjs mobile input font ≥ 16px, tap targets ≥ 36px, CLS ≤ 0.1 on the auth route.
- NEVER social buttons with hand-drawn brand logos → ALWAYS the provider's simple glyph or a text-labeled outline button.
- NEVER a wizard step that cannot be revisited → ALWAYS completed steps are clickable buttons (Blueprint 18).
- Cross-references: field and stepper anatomy in Blueprint 18, dialog usage in 19, error copy rules in 25.
- Delivery check: submit with an empty email and a short password; both errors must appear inline with focus on the first invalid field.
- Delivery check: complete the wizard with keyboard only; every tile must be selectable via the radio-group keys.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

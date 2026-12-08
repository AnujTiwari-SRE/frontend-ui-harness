# Blueprint 19: Responsive Dialogs & Mobile Bottom Sheets

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "modal", "dialog", "drawer", "bottom sheet", "confirm", "popup form", "detail inspector" — and inside Blueprints 01, 05, 09, 11, 14 wherever an overlay opens.
- One component, two presentations: the ResponsiveDialog golden switches at 768px. Building separate desktop/mobile overlays is banned.
- Pairs with Baseline 00 (always), plus 18 (forms inside), 25 (destructive confirmations), 13 (selects inside dialogs use portal panels).

## 2. Default Theme, Surface Ladder & Color Allocation
- Surface `--popover` with `shadow-lg` + dark specular top edge; backdrop `bg-background/60` with `backdrop-filter: blur(4px)` on desktop, plain dim on mobile.
- Header/footer zones: footer sits on `bg-surface/50`; destructive primary buttons use `--destructive` fill (the one place a solid status color is allowed: a small button, never a surface).
- Locked destructive dialogs keep a destructive-tint header icon disc (Blueprint 25 anatomy).

## 3. Typography, Hierarchy & Concentric Geometry
- Title: 16px `font-semibold tracking-[-0.01em]`; subtitle `text-sm text-muted-foreground` (one line); body text `text-sm`.
- Footer buttons: verb-explicit labels ("Delete API key", "Apply to prod") — "OK" / "Yes" / "Confirm" alone are banned.
- Concentric: dialog `rounded-2xl` → inner wells `rounded-xl` → controls `rounded-lg`; drawer `rounded-t-2xl` with inner zones following the same steps.

## 4. Exact Layout Architecture & Spatial Rhythm
- Desktop (≥ 768px): centered `max-w-lg w-full rounded-2xl border bg-popover shadow-lg`; wide variant `max-w-2xl` for inspectors with tables.
- Mobile (< 768px): bottom-anchored `w-full rounded-t-2xl border-t bg-popover pb-[max(1rem,env(safe-area-inset-bottom))]` with a drag handle (`w-9 h-1 rounded-full bg-border-strong mx-auto mt-2.5`).
- 3 zones: sticky header `px-6 py-4 border-b flex items-start justify-between gap-4` → scrollable content `px-6 py-5 max-h-[70dvh] overflow-y-auto space-y-4` → sticky footer `px-6 py-4 border-t bg-surface/50 flex flex-col-reverse sm:flex-row sm:justify-end gap-2`.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Header: title + subtitle stack left; close button right (`size-8` icon button, X, `aria-label="Close"`).
- Content: form fields (Blueprint 18), detail rows, or prose — with the first focusable element receiving focus on open (or the dialog itself for read-only content).
- Footer: Cancel (outline/ghost) + primary action; destructive flows put the destructive button last with the target named in its label.
- Confirmation variant: icon disc + consequence sentence naming the exact object ("Delete key `sk_live_••••4f2a`? Apps using it stop working immediately.") + optional typed-name gate (Blueprint 06).
- Progress variant: multi-step content swaps zones 2 only; header shows step micro-label ("Step 2 of 3").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Focus trap while open; Escape closes (except locked destructive operations mid-flight); backdrop click closes non-destructive dialogs only.
- On close, focus restores to the invoking element — always, including after successful submits.
- `role="dialog" aria-modal="true"` with `aria-labelledby` on the title and `aria-describedby` on the subtitle where present.
- Open animation: 180ms opacity + `translateY(4px) → 0` (desktop) or `translateY(16px) → 0` (drawer); close is 120ms opacity. Transform/opacity only; disabled under reduced motion.
- Body scroll locks while open; the page behind is inert.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: fully wired form/detail with real data; submit mutates the underlying view (row added, item deleted) so the dialog demonstrably works.
- Loading: submit pending = spinner + verb label, all controls disabled, Escape locked during the mutation.
- Empty: a picker-dialog with no options shows the 3-part empty state inside zone 2.
- Error: submit failure = tinted AlertSurface pinned at the top of zone 2 with Retry; the dialog stays open with input intact.
- Mobile: drawer presentation with ≥ 40px buttons, 16px inputs, safe-area padding; tall content scrolls inside zone 2 only.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER separate desktop/mobile overlay components → ALWAYS the single responsive switch.
- NEVER "OK"/"Yes" buttons → ALWAYS verb-explicit labels.
- NEVER losing focus on close → ALWAYS restore to the invoker.
- NEVER a dialog that scrolls the page behind it → ALWAYS zone-2 internal scroll + body lock.
- NEVER backdrop-dismiss on destructive confirmations → ALWAYS explicit button dismissal.
- Verified by: verify.mjs dialog smoke (open, Escape close, no overflow) on routes mounting dialogs; lint-ui PASS.
- NEVER stacked dialogs beyond depth 2 → ALWAYS return to the parent or replace, with the confirm-on-dialog case as the only depth-2 pattern.
- NEVER a drawer without a drag handle and a close button → ALWAYS both dismissal paths plus Escape.
- Cross-references: forms in Blueprint 18, destructive states in 25, select panels inside dialogs in 13.
- Delivery check: open the dialog at 390x844; the footer buttons must stack full-width with the primary action last visually but first in tab order after content.
- Delivery check: submit an invalid form inside the dialog; it must stay open with the error surface pinned at the top of the content zone.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

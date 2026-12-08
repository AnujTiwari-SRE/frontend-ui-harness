# Blueprint 21: Notifications, Toasts & Tinted Alert Surfaces

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "toast", "notification", "alert", "banner", "bell", "snackbar" — and automatically after every mutation (save, delete, prove, deploy) in every blueprint.
- Three distinct surfaces with distinct jobs: AlertSurface (inline, persistent), Toast (transient feedback), NotificationBell (stored feed). Never substitute one for another.
- Pairs with Baseline 00 (always), plus 20 (bell placement), 25 (error surfaces), 31 (verdict boxes reuse AlertSurface).

## 2. Default Theme, Surface Ladder & Color Allocation
- Every severity uses its tint pair: `--info-subtle`/`--info-border`, `--warning-subtle`/`--warning-border`, `--destructive-subtle`/`--destructive-border`, `--success-subtle`/`--success-border`, with `--foreground` text and a 3px accent bar in the solid severity token.
- Solid severity backgrounds on surfaces are banned (lint solid-status rule); the only solid severity element allowed is the 3px bar and small icon chips.
- Toasts sit on `--popover`; the bell's unread dot is `--primary`.

## 3. Typography, Hierarchy & Concentric Geometry
- AlertSurface title `text-sm font-semibold`; body `text-sm` readable at full foreground; toast text `text-sm` with `font-medium` lead phrase.
- Bell item text: 2-line `text-sm` message; timestamps `text-xs tabular-nums text-muted-foreground`.
- Concentric: surfaces `rounded-xl` with inner action buttons `rounded-lg`; toasts `rounded-xl`; bell popover `rounded-xl` with rows `rounded-lg` inside `p-1.5` padding zones.

## 4. Exact Layout Architecture & Spatial Rhythm
- AlertSurface: `relative rounded-xl border p-4 pl-5 flex gap-3 overflow-hidden` with the accent bar as `before:` pseudo (`inset-y-0 left-0 w-[3px]`).
- Toast stack: fixed `right-4 bottom-4 z-50 flex flex-col gap-2`, max 3 visible, newest at the bottom; mobile: full-width inset `left-4 right-4` above the safe area.
- NotificationBell popover: `w-[360px] max-w-[92vw] rounded-xl border bg-popover shadow-lg p-0` — header zone, tabs zone, scroll list `max-h-[360px] overflow-y-auto`, optional footer link.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- AlertSurface: leading semantic icon (`size-4 mt-0.5 shrink-0`, severity-colored) → text stack (title + body) → optional right action button or dismiss X (`size-8` ghost). Variants: info, warning, destructive, success — same geometry, different tint pair.
- Toast: left severity border (`border-l-4`), concise message (verb + object: "Workspace saved"), optional Undo/action button, close X; `role="status" aria-live="polite"` (destructive uses `role="alert"`).
- Bell trigger: `size-9` icon button; unread = 8px `--primary` dot at top-right (with `aria-label="N unread notifications"`).
- Bell items: unread dot (6px primary) or read spacer, message (2-line clamp), relative timestamp right (`tabular-nums`), hover bg `--elevated`; header row = "Notifications" + "Mark all read" ghost; tabs All | Unread (concentric segmented).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Toasts auto-dismiss at 5000ms, pause on hover/focus, and are fully keyboard reachable (focus moves only on user action, never stolen on arrival).
- Undo inside a toast reverses the mutation and swaps the toast to a success confirmation.
- Bell: opens on click, Escape closes and refocuses the trigger; items are buttons/links; "Mark all read" clears dots without closing.
- AlertSurface dismiss (when allowed) animates height-free: 150ms opacity fade, then removal (CLS-safe because surfaces are in-flow only in non-critical zones; critical error surfaces are NOT dismissible).
- All motion transform/opacity only, 150–180ms; reduced motion = instant appearance.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: bell with 3–5 realistic notifications (deploy finished, member invited, prove passed) with relative times.
- Loading: bell list shows 3 skeleton rows; AlertSurface has no loading state (it renders only with content).
- Empty: bell empty state = icon disc + "You're all caught up" + muted line; a filtered Unread tab with zero unread shows the same.
- Error: notification fetch failure = tint row inside the popover with Retry; a failed mutation's toast is destructive with the reason + Retry action.
- Mobile: toasts respect `env(safe-area-inset-bottom)`; bell popover becomes a Sheet (Blueprint 19) at `max-w-[92vw]` anchoring rules.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER solid `bg-warning`/`bg-destructive` banners → ALWAYS tint pair + 3px bar (lint solid-status rule).
- NEVER toasts for errors that block work → ALWAYS inline AlertSurface + field errors (Blueprint 18).
- NEVER more than 3 stacked toasts → ALWAYS queue with the cap.
- NEVER icon-only dismiss without a label → ALWAYS `aria-label="Dismiss"`.
- NEVER a bell without an empty state → ALWAYS the caught-up anatomy.
- Verified by: lint-ui solid-status rule; verify.mjs dialog smoke for the bell popover; contrast PASS on tint pairs in both themes.
- NEVER a toast as the only record of a destructive outcome → ALWAYS pair it with the persistent surface (list update, audit entry, or AlertSurface).
- NEVER auto-dismissing error toasts → ALWAYS errors persist until dismissed or resolved.
- Cross-references: mutation feedback in Blueprints 06, 09, 22, 31; error anatomy in 25.
- Delivery check: trigger 5 toasts quickly; only 3 may be visible and the queue must drain in order.
- Delivery check: hover a toast at 4.9s; it must not dismiss until hover ends.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

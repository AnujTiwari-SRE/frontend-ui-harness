# Blueprint 06: Workspace, Account & Security Settings

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "settings", "preferences", "workspace admin", "account page", "security settings", "API keys", "members & roles", "notifications settings".
- Pairs with Baseline 00 (always), plus 13 (selects for timezone/roles), 18 (forms), 21 (alerts), 22 (avatar dropzone).

## 2. Default Theme, Surface Ladder & Color Allocation
- Inherits the app theme. Settings cards on `--card`; card footers on `bg-surface/60`; the category rail is plain canvas with `--elevated` active rows.
- Danger Zone is the single exception surface: `border-destructive-border bg-destructive-subtle/30` — a tint, never a solid destructive card.
- Save buttons are primary only when their section is dirty; otherwise disabled/muted. No other primary elements compete on the page.

## 3. Typography, Hierarchy & Concentric Geometry
- Page H1 per Baseline; section card titles H3 15px semibold with 13px muted descriptions; rail labels `text-sm font-medium`.
- API keys and IDs are `font-mono text-xs` with CopyButton; member counts and quotas `tabular-nums`.
- Concentric: cards `rounded-xl`; inner wells (key rows, switch rows) `rounded-lg`; footer band follows the card radius with `rounded-b-xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Page: sticky PageHeader → `max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-8`.
- Left rail: vertical category nav (General, Profile, Members & Roles, API Keys, Notifications, Security). Below 1024px it becomes a horizontal scrollable segmented pill bar.
- Right column: `space-y-6` of independent section cards — each group saves on its own. A single monolithic form is banned.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Section card anatomy: header `p-6 pb-4` (title + description), body `px-6 pb-6 space-y-4`, footer `px-6 py-3.5 border-t bg-surface/60 flex items-center justify-between` (muted helper hint left, per-section "Save changes" right, enabled only when dirty).
- Profile: avatar FileDropzone (Blueprint 22) + name/username/bio fields per Blueprint 18.
- Members: table of avatar + name + email, role via Blueprint 13 custom select, remove via AlertDialog confirm.
- API Keys: masked key rows (`sk_live_••••••••4f2a`) with CopyButton, created/last-used in `tabular-nums`, Revoke behind an AlertDialog naming the key.
- Notifications: switch-row matrix `space-y-3 divide-y` — each row = label + description + Switch, grouped by channel.
- Danger Zone: workspace deletion requires typing the workspace name into a confirm dialog (exact-match enables the destructive button) + audit line of who/when after action.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Rail nav is a list of real links/buttons with `aria-current` on the active section; the mobile pill bar scrolls horizontally with visible focus rings.
- Switches are `role="switch"` with `aria-checked`; role selects follow Blueprint 13 keyboard rules (arrows, Home/End, type-ahead, Escape).
- Dirty state is tracked per section; navigating away with unsaved changes in a section prompts only for that section.
- Save success = success toast (Blueprint 21) + footer hint updates to "Saved · 14:02:11" in `tabular-nums`.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: realistic workspace data (member names, roles, key ages, notification defaults).
- Loading: per-card skeletons — one slow section never blanks the whole page.
- Empty: no API keys yet → 3-part empty state inside the card with "Create key" CTA; no members beyond owner → invite CTA row.
- Error: a failed save keeps edits in place, shows a destructive-tint line in that card's footer with Retry.
- Mobile: rail becomes the pill bar; cards go full width `p-4` minimums hold; switches keep ≥ 40px row height; inputs 16px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER one 40-field form with a single bottom Save → ALWAYS per-section cards with per-section save.
- NEVER unconfirmed destructive actions → ALWAYS typed-name or explicit AlertDialog confirmation.
- NEVER native `<select>` for timezone/roles → ALWAYS Blueprint 13.
- NEVER full API keys rendered in plain text → ALWAYS masked + CopyButton + revoke flow.
- NEVER a solid red Danger Zone → ALWAYS the destructive tint recipe.
- Verified by: lint-ui PASS (raw-select, solid-status rules); verify.mjs overflow + tap-target audits on the settings route.
- NEVER a settings page where one Save covers unrelated groups → ALWAYS per-section dirty tracking and saves.
- NEVER role changes without a confirm for privilege escalation → ALWAYS an AlertDialog naming the member and the new role.
- Cross-references: select mechanics in Blueprint 13, dropzone in 22, toast feedback in 21, form rhythm in 18.
- Delivery check: edit two sections, save one; the other must still show its dirty Save button.
- Delivery check: revoke flow must name the exact key being revoked inside the confirmation dialog.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

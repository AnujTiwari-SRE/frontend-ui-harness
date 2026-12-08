# Blueprint 30: Live Presence, Avatars & Collaborative Feeds

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "presence", "avatars", "collaborators", "who is online", "live users", "team members list", "viewers" — and inside Blueprints 02 (Who is here), 07 (assignees), 12 (status), 17 (actors).
- HARD BAN: a plain-text `<li>` name list is never an acceptable presence UI.
- Pairs with Baseline 00 (always), plus 21 (presence-change toasts are rare — prefer silent updates), 17 (activity actors).

## 2. Default Theme, Surface Ladder & Color Allocation
- Rows are transparent on their container surface; avatar tiles on `--elevated` with `--border` rings; the live dot is `--success` with a `ring-2 ring-card` halo matching the surface behind it.
- Role pills: Driver = `bg-primary-subtle text-primary border-primary-border`; You = `bg-surface text-muted-foreground border-border`; Observer/other roles = neutral pair.
- Away/idle state: the dot switches to `--warning`; offline rows dim to `opacity-55` and sort last.

## 3. Typography, Hierarchy & Concentric Geometry
- Names `text-sm font-medium truncate min-w-0`; status lines `text-xs text-muted-foreground truncate`; initials inside avatars `text-xs font-semibold`.
- Counts ("4 online") are `tabular-nums` inside the header pill.
- Avatars are `rounded-full` at every size (size-6 list, size-7 stack, size-8 rows); pills `rounded-full`; the stack overlap uses `-space-x-2` with `ring-2 ring-card`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Presence card list: rows `py-2.5 flex items-center justify-between gap-3 border-b border-border/60 last:border-b-0` inside a `p-5` card (Blueprint 02 rail) or a popover list.
- Header avatar stack: up to 4 overlapping `size-7` avatars + a `+N` overflow badge (`size-7 rounded-full bg-surface border text-[11px] tabular-nums`).
- Full member pages reuse the row anatomy inside a Blueprint 15 table (avatar+name as the primary cell).

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Member row left (`flex items-center gap-3 min-w-0`): avatar wrapper `relative shrink-0` — `size-8 rounded-full bg-elevated border border-border flex items-center justify-center text-xs font-semibold` initial/photo + live dot `size-2.5 rounded-full bg-success ring-2 ring-card absolute -bottom-0.5 -right-0.5` — then the name/status stack (`min-w-0`: name row, optional muted status line like "Steering sandbox" / "Viewing timeline").
- Member row right (`flex items-center gap-1.5 shrink-0`): role pills (Driver / You / Observer) + optional overflow menu.
- Overflow badge tooltip/popover: full collaborator list (same row anatomy, compact) — the `+N` is a button, never dead text.
- Join/leave transitions: rows fade/slide via opacity + transform 180ms; a join shows a one-line `aria-live` announcement ("Priya joined as observer") without a toast.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Rows with actions are buttons or contain buttons; the stack overflow opens a popover with the full list (Escape closes, focus restores).
- Avatar images carry `alt=""` (decorative — the name text is adjacent); initial tiles expose the name via the adjacent text, not aria duplication.
- Live dot pulse is reserved for the "live/streaming" context (rooms); static presence lists use solid dots (motion discipline, Blueprint 27).
- Hover on a row reveals the overflow menu trigger; focus-within does the same for keyboard users.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 3–5 members with mixed roles and statuses (one driving, one steering, observers), one away.
- Loading: skeleton rows (circle + two bars) at row height.
- Empty: a room alone-state shows your own row + "Share the join link" row with CopyButton (the recovery action).
- Error: presence socket failure = the header pill switches to a warning tint "Reconnecting" with the last-known list kept visible; Retry appears after 10s.
- Mobile: rows keep 40px+ height; the header stack caps at 3 + overflow; status lines truncate before names do.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER plain-text name lists → ALWAYS avatar + dot + name + role anatomy.
- NEVER colored dots without the surface ring → ALWAYS `ring-2 ring-<surface>` halos (dots vanish on matching backgrounds otherwise).
- NEVER initials in proportional figures for counts → counts are `tabular-nums` pills.
- NEVER toast spam on join/leave → ALWAYS silent rows + aria-live summary.
- NEVER dead `+N` text → ALWAYS an opening button.
- Verified by: lint-ui PASS; verify.mjs contrast audit (dot vs surface is decorative, but role pill text clears 4.5:1).
- NEVER presence dots that disagree with the member list → ALWAYS one presence source feeding header stack, card list, and assignee pickers.
- NEVER avatars that load external placeholder services → ALWAYS initials tiles or product-hosted photos.
- Cross-references: rail usage in Blueprint 02, assignees in 07, actor rows in 17.
- Delivery check: have a member go away/idle; the dot, the sort order, and the header stack must update together.
- Delivery check: the overflow popover must list every member the +N badge summarizes, in the same order.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.

# Blueprint 14: Global Cmd+K / Ctrl+K Command Palette

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "command palette", "Cmd+K", "Ctrl+K", "global search", "quick actions", "spotlight" — and by default in every app shell (Blueprints 01, 02, 07, 10, 12 include one).
- Pairs with Baseline 00 (always), plus 19 (overlay mechanics), 20 (header trigger placement).

## 2. Default Theme, Surface Ladder & Color Allocation
- Surface: `--popover` with `shadow-lg` and the dark specular top edge; backdrop is a dimmed translucent layer with `backdrop-filter: blur(4px)`.
- Group labels muted; the active row is `--elevated`; shortcut kbd chips sit on `--surface` with `--border`.
- No primary-colored rows: `--primary` appears only in the trigger's focus ring and the active row's left icon.

## 3. Typography, Hierarchy & Concentric Geometry
- Input text `text-base md:text-sm`; result labels `text-sm`; group labels 11px uppercase `tracking-[0.06em]`; footer legend `text-xs text-muted-foreground`.
- Kbd chips: `font-mono text-[11px] rounded-md border border-border bg-surface px-1.5 py-0.5`.
- Concentric: dialog `rounded-2xl` → result rows `rounded-lg`; mobile drawer `rounded-t-2xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Trigger: `h-9 rounded-lg border border-border bg-surface/80 px-3 text-sm text-muted-foreground flex items-center gap-2 hover:border-border-strong` — search icon + "Search..." + platform kbd (`⌘K` on macOS, `Ctrl K` elsewhere).
- Desktop dialog: centered `max-w-lg w-[92vw] rounded-2xl border border-border bg-popover shadow-lg overflow-hidden`, top offset ~15dvh.
- Mobile (< 768px): bottom-anchored drawer `rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]`.
- Internal zones: search row `h-12 px-4 border-b flex items-center gap-3` → results `max-h-[340px] p-2 overflow-y-auto` → legend footer `px-4 py-2 border-t bg-surface flex justify-between`.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Search row: `size-4` Search icon, borderless input (no outline, no ring — the dialog frame carries focus), Esc kbd chip right.
- Result row: `rounded-lg px-3 py-2.5 flex items-center gap-3` — leading `size-4` icon, label, right-aligned muted category or shortcut kbd.
- Groups: Navigation, Actions, Preferences (or domain groups: Pages, Create, Recent) with micro-label headers; recent items first when the query is empty.
- Legend footer: "↑↓ Navigate" · "Enter Select" · "Esc Close" in `text-xs`.
- Zero-match state: icon disc + "No results for '<query>'" + hint line ("Try a page name or an action like 'Create'").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Global listener: `(metaKey || ctrlKey) + k` toggles from anywhere, including inside inputs; the trigger button and a custom `harness:open-command-palette` event open the same single instance.
- Inside: ArrowUp/ArrowDown cycle enabled results (wrapping), Enter executes and closes, Escape closes and restores focus to the invoking element; typing filters live (case-insensitive, label + keywords).
- Focus is trapped in the dialog while open; the input keeps focus during filtering; `aria-activedescendant` tracks the active row with `role="listbox"` / `role="option"` semantics (or the cmdk equivalent).
- Open/close animation: 180ms opacity + `scale(0.97 → 1)` / translateY; disabled under reduced motion. Exactly ONE palette instance per page — shells that compose (AppShell + PageHeader) keep a single mount.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: grouped real actions for the product (navigate, create entities, toggle theme) — every row executes something real.
- Loading: async sources show 3 skeleton rows in their group; local results render instantly.
- Empty: the zero-match state above; an empty-query state shows Recents + top actions, never a blank panel.
- Error: a failing async source shows an inline tint row with Retry inside its group; other groups keep working.
- Mobile: drawer variant with ≥ 40px rows, 16px input, safe-area padding; the trigger collapses to an icon button with `aria-label="Search"`.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER two palette instances on one page → ALWAYS a single mount with an event bridge.
- NEVER a palette that only navigates → ALWAYS include create/action rows.
- NEVER focus lost on close → ALWAYS restore to the invoker.
- NEVER results without keyboard cycling → ALWAYS the full key contract.
- NEVER a desktop-centered modal on phones → ALWAYS the bottom drawer below 768px.
- Verified by: verify.mjs commandPalette check (trigger exists, Ctrl+K opens, no horizontal overflow, Escape closes) on every route that mounts it.
- NEVER a palette whose results include disabled actions as clickable rows → ALWAYS disabled rows are visibly muted and skipped by arrow cycling.
- NEVER recent-items that leak other workspaces' data → ALWAYS scope recents to the active workspace.
- Cross-references: overlay mechanics in Blueprint 19, trigger placement in 20, motion in 27.
- Delivery check: open the palette from inside a dialog; it must stack above the dialog and return focus correctly on Escape.
- Delivery check: search with a nonsense query; the zero-match state must name the query and suggest a next step.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

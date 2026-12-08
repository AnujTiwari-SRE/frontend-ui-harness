# Blueprint 23: Code Preview, Log Viewer & Diff Inspector

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "code block", "snippet", "logs", "terminal", "diff", "config viewer", "JSON viewer" — and inside Blueprints 08 (chat code), 10 (docs snippets), 17 (raw details).
- Pairs with Baseline 00 (always), plus 15 (log filtering patterns), 21 (copy feedback via CopyButton).

## 2. Default Theme, Surface Ladder & Color Allocation
- Card on `--card`; header bar on `--surface`; code body on `bg-surface/60` — code never sits on pure black or the raw canvas.
- Syntax colors come from a token-mapped palette (chart tokens + foreground/muted steps) — no rainbow default themes; line numbers at `text-muted-foreground/50`.
- Diff: added lines `bg-success-subtle`, removed lines `bg-destructive-subtle` — tints, never neon green/red fills.

## 3. Typography, Hierarchy & Concentric Geometry
- Code: `font-mono text-[13px] leading-6`; line numbers `tabular-nums select-none`; filename `text-sm font-medium`; language chip `font-mono text-xs`.
- Log lines: `font-mono text-xs leading-5` with severity labels in `text-[11px] uppercase` micro-labels.
- Concentric: card `rounded-xl overflow-hidden` → header zones flat; inner wells in Preview mode `rounded-lg`.

## 4. Exact Layout Architecture & Spatial Rhythm
- CodePreviewCard: `rounded-xl border border-border bg-card overflow-hidden` — header `h-11 px-4 border-b bg-surface flex items-center justify-between gap-2`, body scrolls (`overflow-x-auto`, and `overflow-y-auto` past `max-h-[420px]`).
- Log viewer: toolbar row (severity pills + search + wrap toggle + Follow tail switch) above the scrolling line region; region height is set by context (`h-[320px]` in cards, full-pane in consoles).
- Diff viewer: two-pane (split) on ≥ 1024px, unified below; gutter shows old/new line numbers in `tabular-nums`.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Header left: filename + language chip (+ dirty dot for editors). Header right: Preview | Code segmented tabs (when a preview exists) + CopyButton.
- CopyButton contract: Copy icon + "Copy" → Check + "Copied" for 1500ms, then back; works on the raw text regardless of syntax highlighting.
- Code body: `p-4` with a line-number gutter column; long lines scroll horizontally — wrapping is a viewer toggle in log mode, never forced in code mode.
- Log toolbar: severity filter pills (All | Info | Warn | Error) with `tabular-nums` counts, search input (highlights matches), wrap toggle, Follow tail switch; when the user scrolls up, Follow pauses and a "Jump to latest" pill appears.
- Diff rows: `+`/`-` gutter markers in success/destructive text; context lines muted; file header rows on `--surface` with file path mono + stats (`+12 -3` in tint text).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Text selection works normally inside code (no `user-select: none` on code text; only line numbers are `select-none`).
- `Cmd/Ctrl + F` inside a focused log region scopes search to the log; Escape clears highlights.
- CopyButton is a real button; tabs follow the segmented keyboard pattern; the Follow switch is `role="switch"`.
- Streaming logs append without scroll hijack (Blueprint 17 follow logic); new-line highlight fades over 600ms opacity, disabled under reduced motion.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: realistic code (a config, a handler, a migration) with correct language shapes; logs with mixed severities and real service names.
- Loading: skeleton lines at mono heights inside the card; header renders immediately.
- Empty: a log filter with zero matches shows "No lines match" + "Clear filters" inside the region; an empty file shows a muted centered note, not a blank card.
- Error: a failed log fetch = tinted row with Retry; a diff too large truncates with a "Show full diff" action instead of freezing.
- Mobile: header wraps (tabs move below filename), code scrolls horizontally inside the card, toolbar pills scroll horizontally; page never scrolls sideways.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER raw `<pre>` dumps without the card chrome → ALWAYS the CodePreviewCard anatomy.
- NEVER pure-black code backgrounds → ALWAYS the surface ladder.
- NEVER neon diff fills → ALWAYS subtle tint rows.
- NEVER unselectable code → ALWAYS selectable text, unselectable numbers only.
- NEVER auto-scroll that fights the reader → ALWAYS the Follow-tail pause contract.
- Verified by: lint-ui PASS (raw palette scan covers hex syntax themes); verify.mjs overflow audit on code routes.
- NEVER syntax themes with hardcoded hex palettes → ALWAYS token-mapped colors that follow the active preset.
- NEVER logs that wrap mid-token by default → ALWAYS horizontal scroll with an explicit wrap toggle.
- Cross-references: raw details in Blueprint 17, chat code in 08, docs snippets in 10.
- Delivery check: copy from a highlighted block; the clipboard must contain the raw text with no line numbers.
- Delivery check: stream 500 log lines; the region must stay at 60fps scrolling and Follow must pause on scroll-up.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.

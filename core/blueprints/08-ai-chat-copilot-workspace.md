# Blueprint 08: AI Chat, Copilot & Agent Playground

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "AI chat", "chatbot UI", "copilot", "agent playground", "assistant interface", "chat with documents", "prompt UI".
- Pairs with Baseline 00 (always), plus 14 (command palette for thread search), 23 (code blocks), 27 (streaming motion).

## 2. Default Theme, Surface Ladder & Color Allocation
- Inherits the product theme; history sidebar on `--surface`, conversation canvas on `--background`, composer card on `--card` with `border-border-strong`.
- User bubbles: `bg-surface border border-border` (light) / `bg-elevated` (dark) — neutral, never brand-gradient. Assistant replies are unboxed prose on the canvas.
- Tool/step accordions sit on `bg-surface` wells; code blocks per Blueprint 23. Purple-blue gradient bubbles are banned.

## 3. Typography, Hierarchy & Concentric Geometry
- Assistant prose: `text-[15px] leading-[1.65]` for readability; user bubbles `text-sm leading-relaxed`; thread titles `text-sm font-medium truncate min-w-0`.
- Token counts, durations, and model limits are `tabular-nums`; model names in the selector are `text-sm font-medium` with a muted context badge.
- Concentric: composer `rounded-2xl` with inner textarea zone and `rounded-full` send button; starter cards `rounded-xl` with `rounded-lg` icon wells.

## 4. Exact Layout Architecture & Spatial Rhythm
- Frame: `h-dvh flex overflow-hidden`. History sidebar 260px collapsible (`bg-surface border-r`); main column `flex-1 flex flex-col min-w-0`.
- Top bar: `h-[52px] border-b px-4 flex items-center justify-between` — sidebar toggle + model selector pill left; Export + ThemeToggle right.
- Canvas: `flex-1 overflow-y-auto px-4 py-6` with a centered `max-w-3xl mx-auto space-y-6` reading column.
- Composer zone: `shrink-0 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]` — pinned, floating-card style, never inside the scroll region.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Sidebar: "New chat" primary-outline button at top; date-grouped thread list (Today / Yesterday / Last 7 days) with hover-revealed rename/delete icon buttons; active thread `bg-elevated`.
- Empty start state: centered greeting (display font, product-voiced) + `grid-cols-1 sm:grid-cols-2 gap-3` starter prompt cards (icon + 1-line prompt), each card clickable into the composer.
- User message: compact bubble `rounded-2xl px-4 py-3` right-aligned or full-width subtle surface, per product convention — pick one and stay consistent.
- Assistant message: full-width prose with collapsible tool-execution accordions (step name, `tabular-nums` duration, status icon), Blueprint 23 code blocks with header bar + CopyButton, and a hover action bar (Copy, Regenerate, Edit) at `text-muted-foreground` scale.
- Composer (PromptComposer golden): attachment chips row → auto-growing textarea (`text-base md:text-sm max-h-48`) → toolbar row (attach button, mode/tool pill toggles, `tabular-nums` token hint, circular Send/Stop primary button). Card chrome: `rounded-2xl border border-border-strong bg-card shadow-md p-3 focus-within:ring-2 focus-within:ring-ring/40`.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Enter sends; Shift+Enter inserts a newline; the hint sits in the composer footer. Escape stops a streaming response (Stop button mirrors this).
- Streaming text appends without layout thrash; a subtle blinking caret uses opacity only; auto-scroll follows the stream only while the user is pinned to the bottom (scrolling up pauses follow).
- `Cmd+K` searches threads; arrow keys navigate the thread list when it has focus.
- All transitions 150–180ms on opacity/transform; reduced motion disables the caret blink and smooth scrolling.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: a realistic multi-turn conversation with at least one tool step and one code block, domain-authentic to the product.
- Loading: streaming state (Stop button, caret, partial prose) and a "thinking" skeleton row for the pre-token gap.
- Empty: the greeting + starter cards state; a workspace with no threads shows the same in the sidebar with a "Start your first chat" row.
- Error: failed generation = tinted AlertSurface inside the message slot with Retry (regenerates) — the user's prompt is preserved above it.
- Mobile: sidebar becomes a Sheet drawer; composer stays pinned with safe-area padding; textarea 16px; send button ≥ 40px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER gradient chat bubbles → ALWAYS neutral token surfaces.
- NEVER the composer trapped in page scroll → ALWAYS pinned `shrink-0` sibling (verify.mjs composer audit).
- NEVER raw `<pre>` code dumps → ALWAYS Blueprint 23 CodePreviewCard anatomy.
- NEVER auto-scroll hijacking a reading user → ALWAYS pin-to-bottom follow logic.
- NEVER a blank first screen → ALWAYS greeting + starter prompt cards.
- Verified by: lint-ui PASS; verify.mjs composer-clipping = 0 issues, overflow PASS at 390px, CLS ≤ 0.1 while streaming skeleton swaps.
- NEVER a chat UI whose code blocks lack a copy action → ALWAYS Blueprint 23 cards with CopyButton.
- NEVER a send button that stays enabled on an empty composer → ALWAYS disabled until text or an attachment exists.
- Cross-references: composer anatomy mirrors Blueprint 20 header discipline; code in 23; motion in 27; palette in 14.
- Delivery check: stream a long answer, scroll up mid-stream; the view must stay where the user left it with a jump-to-latest pill.
- Delivery check: at 390px the sidebar must become a drawer and the composer must remain fully visible above the keyboard-safe area.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

# Blueprint 22: Drag-and-Drop File Uploader & Manager

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "upload", "dropzone", "file picker", "attachments", "avatar upload", "import CSV", "media library".
- Pairs with Baseline 00 (always), plus 21 (validation errors as AlertSurface), 25 (queue states), 06 (avatar usage).

## 2. Default Theme, Surface Ladder & Color Allocation
- Dropzone rests on `bg-surface/50` with a dashed `--border`; hover firms to `--border-strong`; drag-over switches to `border-primary bg-primary-subtle/50`.
- Queue items on `--card`; progress fill `--primary` on a `--muted` track; failed items get a destructive tint strip, never a red card flood.
- File-type icon discs are neutral `--elevated` with muted glyphs (no rainbow file-type colors).

## 3. Typography, Hierarchy & Concentric Geometry
- Instruction line `text-sm font-medium`; constraint pill `font-mono text-xs`; file names `text-sm font-medium truncate min-w-0`; sizes `tabular-nums text-xs text-muted-foreground`.
- Concentric: dropzone `rounded-xl` → queue items `rounded-xl` → icon discs `rounded-lg`; progress track `rounded-full` inside items.

## 4. Exact Layout Architecture & Spatial Rhythm
- Dropzone: `rounded-xl border-2 border-dashed p-6 sm:p-8 text-center` centered stack with `space-y-3`.
- Queue: `space-y-2` list directly below the dropzone, same width; a summary row ("3 files · 4.2 MB total" in `tabular-nums`) appears when ≥ 2 files are queued.
- In-dialog usage (Blueprint 19) keeps the same anatomy at reduced padding (`p-5`).

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Center stack: `size-11 rounded-full bg-card border flex items-center justify-center` upload icon disc → instruction ("Drag files here or **browse**") → constraint pill ("PDF, PNG, CSV · Max 10 MB").
- Hidden native `<input type="file">` (visually hidden, never `display:none` so it stays operable) wired to both the dropzone click and a visible "Browse files" button.
- Queue item: `rounded-xl border bg-card p-3 flex items-center gap-3` — file-type icon disc (`size-9 rounded-lg bg-elevated`), name+size stack (`flex-1 min-w-0`), progress bar (`h-1.5 rounded-full bg-muted` with `bg-primary` fill) while uploading, status pill (Uploading 64% / Uploaded / Failed), Retry (failed only) and Remove icon buttons.
- Validation: MIME + max-size checked on selection/drop; each rejected file produces one destructive AlertSurface line naming the file and the reason ("report.pdf is 18 MB — limit is 10 MB").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- The dropzone is `role="button" tabindex="0"` with `aria-label` naming accepted types; Enter/Space opens the file picker.
- Drag states: `dragenter`/`dragover` set the active style; `dragleave` on the true boundary only (child-element flicker handled via counter or `relatedTarget` check); drop prevents default navigation.
- Remove/Retry buttons are real buttons with labels; progress is an `aria-live` polite summary at completion ("3 files uploaded"), not per-percent spam.
- Transitions: border/background 150ms on state changes; progress width transitions are the single allowed width animation (it is a progress indicator, GPU-composited via `transform: scaleX` where feasible).

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: queue shows a realistic mix (one uploaded, one uploading at a percentage, one image with thumbnail).
- Loading: the uploading state IS the loading state — determinate progress per file + an indeterminate bar only before bytes start.
- Empty: no files queued → dropzone alone with the constraint pill; a "sample CSV" download link appears for import flows.
- Error: invalid files → AlertSurface lines (Section 5); a failed upload → Failed pill + Retry on the item; partial success never clears the good files.
- Mobile: dropzone padding `p-5`, instruction shortens to "Tap to browse files" (drag is desktop-only), queue items keep ≥ 40px button targets.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a click-only dropzone → ALWAYS keyboard-operable with the button contract.
- NEVER silent file rejection → ALWAYS a named, reasoned AlertSurface per file.
- NEVER `display:none` on the file input → ALWAYS visually-hidden-but-operable.
- NEVER rainbow file-type discs → ALWAYS neutral elevated discs.
- NEVER losing successful uploads when one file fails → ALWAYS per-item state isolation.
- Verified by: lint-ui PASS; verify.mjs tap-target audit on queue buttons; manual drag-state check in the stack demo.
- NEVER an uploader that accepts files past the stated limit and fails at the server → ALWAYS client-side MIME and size gates with named errors.
- NEVER thumbnails that distort aspect → ALWAYS object-cover inside fixed frames.
- Cross-references: error surfaces in Blueprint 21, dialog usage in 19, states in 25.
- Delivery check: drop an oversized file and a wrong-type file together; each must produce its own named error and neither may enter the queue.
- Delivery check: operate the whole uploader with keyboard only, including removing a queued file.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.
- NEVER progress that resets on a retry → ALWAYS resume or clearly restart the single file, never the whole queue.

# Blueprint 20: Collapsible Sidebar, PageHeader & Mobile Nav

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "sidebar", "header", "navigation", "app shell", "layout", "menu" — and by default in every authenticated app (Blueprints 01, 02, 06, 07, 09 build on this shell).
- Pairs with Baseline 00 (always), plus 14 (header palette trigger), 21 (notification bell), 30 (footer user row).

## 2. Default Theme, Surface Ladder & Color Allocation
- Sidebar on `--surface` with a `border-r` hairline; PageHeader on `bg-card/85 backdrop-blur` with `border-b`.
- Nav default text `--muted-foreground`; hover `--elevated` bg + `--foreground` text; active `--elevated` bg + `--foreground` + 2px `--primary` left indicator.
- The primary CTA in the header is the view's only primary element; the workspace switcher and user row stay neutral.

## 3. Typography, Hierarchy & Concentric Geometry
- Nav labels `text-sm font-medium`; group labels 11px uppercase `tracking-[0.06em] text-muted-foreground`; breadcrumb `text-sm` with muted separators.
- Header title (when no breadcrumb): 16px–18px semibold per Baseline H2 rules; context chips mono `text-xs`.
- Counts on nav items (Services · 6, Alerts · 1) are `tabular-nums` in muted pills.
- Concentric: nav buttons `rounded-lg`; switcher well `rounded-lg`; collapsed-mode tooltips on `--popover rounded-lg`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Sidebar: `w-[240px]` expanded, `w-[64px]` collapsed on lg+; below lg it becomes a slide-over Sheet (Blueprint 19 mechanics).
- Sidebar zones: workspace switcher (`h-14 px-3 border-b`) → scrollable nav groups (`p-3 space-y-6`, `overflow-y-auto`) → pinned footer (`border-t p-3`: user row + collapse toggle).
- PageHeader: `h-14 sticky top-0 z-40 border-b bg-card/85 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-3`.
- Header left: mobile menu button (`lg:hidden size-10`) + breadcrumb/title + optional mono context chips. Right: utility cluster per Section 5.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Workspace switcher: logo tile (`size-8 rounded-lg`) + name (`text-sm font-semibold truncate min-w-0`) + plan micro-label + ChevronsUpDown icon; opens a Blueprint 13-style menu with workspace list + "Create workspace".
- Nav item: `h-9 px-3 rounded-lg flex items-center gap-2.5 text-sm font-medium` — Lucide icon `size-4 stroke-[1.75]`, label, optional right count pill. Collapsed mode: icon-only with tooltip + `aria-label`.
- Group structure: micro-label + 1–6 items; dividers are spacing, not lines, between groups.
- Header utility cluster (right, in order): CopyButton (contextual), Cmd+K trigger (Blueprint 14), NotificationBell (Blueprint 21), ThemeToggle, single primary CTA.
- ThemeToggle (DEFAULT, v20.6.1): binary Sun/Moon icon button in the header on every build — system preference first load, explicit light/dark choice persisted (`localStorage "theme"`), pre-paint script, `data-theme-toggle`, `aria-pressed`, `aria-label` names the next state, reachable at 320/390 (never inside desktop-only nav). Brief `theme{mode:"toggle",default_theme:"system"}`; only recorded `single-explicit`+rationale opts out.
- Mobile Sheet nav mirrors the desktop groups exactly — same labels, same order, larger rows (`h-11`).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Sidebar collapse toggle is a button with `aria-expanded`; state persists (localStorage `sidebar-collapsed`).
- Nav items are links with `aria-current="page"` on the active route; focus order: switcher → nav → footer.
- Header stays sticky without layout shift: the `h-14` height is constant across themes and states; CLS impact zero.
- Transitions: sidebar width animates via transform on the Sheet variant only; the desktop collapse is instant or 150ms width with content fade — never a janky margin animation on the main canvas (use grid template transition where supported, else instant).
- All buttons ≥ 40px tall on mobile (header menu button `size-10`).

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: real product nav with grouped sections, counts, and a populated user row.
- Loading: shell renders instantly; nav counts skeletonize as small pills, never blocking the canvas.
- Empty: a fresh workspace shows the same nav (destinations exist before data does) — no special empty shell.
- Error: a failed workspace fetch shows the switcher in an error tint with Retry; the last-known nav remains usable.
- Mobile: Sheet nav with safe-area padding; header compresses (search becomes an icon button opening the palette full-screen drawer).

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a sidebar that pushes content with animated margins → ALWAYS grid/transform mechanics.
- NEVER icon-only nav without tooltips + labels → ALWAYS the collapsed-mode contract.
- NEVER more than one primary in the header → ALWAYS the single-CTA rule.
- NEVER a non-sticky header on scrollable app views → ALWAYS `sticky top-0` with blur.
- NEVER different mobile nav content → ALWAYS mirrored groups in the Sheet.
- Verified by: verify.mjs overflow + CLS audits (header stability), tap-target audit on mobile header; lint-ui PASS.
- NEVER a header whose height changes between themes or states → ALWAYS the constant h-14 frame.
- NEVER nav badges with counts in proportional figures → ALWAYS tabular-nums pills.
- Cross-references: palette trigger in Blueprint 14, bell in 21, user row in 30, sheet mechanics in 19.
- Delivery check: collapse and expand the sidebar 5 times; persisted state must match the final position after a reload.
- Delivery check: at 390px the header must show menu, title, and at most 2 utility icons before overflow into the palette/sheet.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.

## Responsive header (v20.6.1)
- Desktop nav hiding below md/lg requires a mobile pattern (Sheet/
  Drawer, details disclosure, bottom nav, wrap-links) recorded as
  brief `responsive.nav_pattern`; touch targets ≥44px; zero overflow
  at 320/390; theme toggle stays visible/tappable on mobile.
  Matrix 320/390/768/1024/1440/2560 gated by check-responsive +
  verify report.responsive.

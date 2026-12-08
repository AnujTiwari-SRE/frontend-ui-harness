---
name: ui-architect
description: Produce a <=20-line visual and structural blueprint before writing UI code — archetype mapping, light/dark default mode, 90/8/2 colour budget, surface ladder, typography and spacing plan. Use BEFORE ui-builder for any new page, surface, dashboard, landing page or layout, in any agent on macOS, Linux or Windows.
---

# UI Architect

Read `core/tokens.css`, `core/DESIGN.md`, `core/components-manifest.md`. Produce the <= 20-line blueprint (format: `core/prompts/architect-prompt.md`). This pass touches no feature code; it fills DESIGN.md's project choices and the `--primary` value once per project.

## 1. Archetype-first mapping
Match the task to the closest existing pattern before inventing structure:
- Pages: `LandingPage`, `AuthFlow`, `DashboardPage`, `ListDetailPage`, `SettingsPage`, `OnboardingWizard` (the 6 Golden Page Archetypes).
- Shells: `AppShell` for nav-led apps; `PageHeader` + `SplitWorkspace` for operational workspaces with an inspector rail and pinned composer.
- Compose from the 17 Goldens and 47 `ui/*` primitives; a blueprint that names a hand-rolled dialog, table, form or chart is wrong.

## 2. Default mode (intentional, not accidental)
- **Light mode default:** SaaS, productivity, commerce, healthcare, editorial.
- **Dark mode default:** developer tools, observability / incident consoles, media apps — or whenever the user explicitly asks.
- Both modes ship regardless (tokens define both); the choice is which one the design is tuned and screenshotted in first.

## 3. Colour budget — 90 / 8 / 2 (hard contract, DESIGN.md)
- 90% neutral: the 4-tier surface ladder `--background` -> `--surface` -> `--card` -> `--elevated`, plus `--foreground` / `--muted-foreground` text.
- 8% structure & subtle status: `--border`, `--border-strong`, and tinted status surfaces `bg-*-subtle border-*-border`.
- 2% saturated `--primary`: the single primary CTA per view, active tab/nav indicator, focus rings. Nothing else.
- Status is `AlertSurface` or a subtle tint — never solid `bg-warning`/`bg-destructive` floods, never decorative coloured bars on headings.

## 4. Micro-typography & spatial plan
- Headings: display tier of the DESIGN.md scale, tight tracking, one h1 per page. Micro-labels: tracked uppercase small text. Mono only for code, IDs and numbers.
- `tabular-nums` on ALL metrics, timestamps and table numbers — digits never jitter.
- Spacing floors: page `p-4 sm:p-6 lg:p-8`; sections `space-y-6`; cards `p-5` (panels `p-6`, compact tiles `p-4` minimum); gaps `gap-4` minimum, `gap-6` for primary two-column layouts; forms `space-y-4` fields / `space-y-2` label-to-control.
- Prefer asymmetric, content-led grids (a wide primary column + a narrow rail, offset heroes) over uniform card grids; reject bento grids, centred app layouts and icon-feature rows unless the brief is marketing and DESIGN.md allows it.
- Hierarchy by size and weight, not boxes and shadows: state what the user sees first, second, third.

## Blueprint output (<= 20 lines)
Archetype · shell · mode · primary CTA (the one 2% moment) · surface ladder per region · type steps · spacing plan · components reused (exact names) · states required · explicit NOT-this list.

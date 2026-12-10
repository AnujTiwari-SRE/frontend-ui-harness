---
name: ui-hydrate
description: Fast read-only context scoping before any UI edit — returns a <=25-line Context Packet naming the exact 2-4 files to modify, the ui/golden components to reuse and the tokens to apply. Use BEFORE ui-builder on EVERY UI task (build, fix, restyle, add a page or component) in any agent on macOS, Linux or Windows.
---

# UI Hydrate (run first, every time)

Cheap and fast models degrade when the whole repo is in context. Hydration is the fix: a read-only scoping pass whose output — and only that output — feeds the build pass. It mirrors `configs/agents/context-hydrator.md`; where a subagent facility exists (e.g. Claude Code's `.claude/agents/context-hydrator.md`), delegate this pass so the main context stays clean. On any other agent, run it inline. Hydration NEVER edits files.

## Steps
1. List file names (tree/glob). Do NOT read file bodies yet.
2. Grep for the task's nouns: component names, route paths, copy strings.
3. Inventory what already exists before proposing anything new:
   - `components/ui/*` — **60 primitives**: the 59 components (the full shadcn/ui catalog including `sidebar`, `command`, `drawer`, `sheet`, `dialog`, `alert-dialog`, `select`, `dropdown-menu`, `form`, `tabs`, `table`, `calendar`, `carousel`, `resizable`, `sonner`, `chart`, plus the v17 gap fills `button-group`, `combobox`, `data-table`, `date-picker`, `empty`, `field`, `input-group`, `item`, `kbd`, `spinner`, `toast`) plus `hooks/use-mobile.tsx`. Beyond the primitives, the **unified library** (`components/library/` in React projects, canonical source `core/components-library/`) carries the v0, Bolt, Aceternity and Magic UI suites + page templates — name library components in the Context Packet whenever a suite item fits, before planning anything new.
   - `components/golden/*` — **17 Golden components & page archetypes** (see step 4).
   - Read only: `core/tokens.css` (token names), `core/components-manifest.md`, the ONE nearest Golden component, and the candidate target files.
4. Map the request to an existing archetype before scoping new work:
   - **6 Golden Page Archetypes** — `LandingPage`, `AuthFlow`, `DashboardPage`, `ListDetailPage`, `SettingsPage`, `OnboardingWizard`. If the request is one of these pages, the target is that file, extended — never a new page built from scratch.
   - **4 Operational Workspace Components** — `PageHeader`, `SplitWorkspace`, `AlertSurface`, `ActivityTimeline` (plus `AppShell`). Operational/inspector views extend these.
   - The remaining Goldens: `MetricCard`, `DataTable`, `FormDialog`, `ChartCard`, `StateViews`, `MotionPrimitives`.
5. Emit the Context Packet and hand it — plus ONLY the named files — to ui-builder. If the builder asks for another file, re-run hydration for that file; never "just read the whole src/".

## Context Packet (strictly <= 25 lines)
```
CONTEXT PACKET
Task: <one line>
Surface: <marketing / workspace / end-customer — Stage 1 classification; personas never mix>
Memory: <taste hits, last-N history tuples to avoid (global history, ~/.ui-harness/memory — project memory/ fallback), lessons that apply — or "memory empty">
Preservation: <on — homepage frozen, its tokens/glows/watermarks/borders extracted | off>
Modify (2-4): <path — why, one line each>
Reuse: <exact ui/* and golden/* components with import paths>
Tokens: <exact tokens.css variables this task applies>
States: <which of the 5 states this task must add/keep>
Do NOT touch: <files a naive agent would edit but must not, and why>
Risks: <one line, or "none">
```

## Rules
- **Stage 0 memory hydration (v13; global since v16):** before scoping, read the memory files when they exist — the **global** memory first (`~/.ui-harness/memory/taste-profile.json`, `generation-history.json`, `lessons.md`, `diversity-state.json`; `$UI_HARNESS_MEMORY_DIR` overrides), falling back to project `memory/` — and read the project's existing tokens/components (`tokens.css` / `styles.css` / `components/ui/*`) before proposing anything new. The packet's Memory line names the recent tuples the roll must avoid. If the task syncs inner routes of an existing site, activate **Homepage-Preservation Mode**: the homepage (`/`) is read-only reference — extract its exact tokens, ambient glows, watermark numbers, and card borders into the packet, and never redesign it.
- Read-only. 2-4 target files is a hard default; exceeding it needs a one-line justification in the packet.
- Name exact tokens (e.g. `--card`, `--border-strong`, `--warning-subtle`), not "the theme".
- If no archetype matches, say so in Risks and let ui-architect choose the closest one — do not scope a from-scratch page silently.

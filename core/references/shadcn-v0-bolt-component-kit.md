# shadcn / v0 / Bolt Component Kit — scrollbar, full catalog, prop contracts (v17)

Everything in this reference is an **original, token-driven re-implementation**
written for the harness: semantic OKLCH tokens only, composable props, GPU-only
motion, reduced-motion fallbacks. Nothing is vendored from upstream source.
Canonical files live in `core/components-library/` and ship inside the React
starter at `src/components/library/` (suites) and `src/components/ui/`
(primitives). Contracts below are the public API — customise through props and
`:root` token overrides, never by editing component source in a project.

## 1. Universal thin rounded OKLCH scrollbar

Defined once in `tokens.css` (and copied into every starter + theme preset):

| Token | Light / Dark | Meaning |
|---|---|---|
| `--scrollbar-size` | `6px` | width + height of every scrollbar |
| `--scrollbar-radius` | `999px` | pill-rounded thumb |
| `--scrollbar-track` | `transparent` | track is invisible |
| `--scrollbar-thumb` | `color-mix(--foreground 22% / 28%, transparent)` | resting thumb |
| `--scrollbar-thumb-hover` | `color-mix(--foreground 38% / 45%, transparent)` | hover thumb |
| `--scrollbar-thumb-active` | `color-mix(--primary 55% / 60%, transparent)` | dragging thumb |

Rules shipped with the tokens: `::-webkit-scrollbar*` (6px, transparent track,
pill thumb with a 1px transparent border + `background-clip: padding-box` for
the inset look, hidden arrow buttons, transparent corner) for Chromium/Safari,
and `scrollbar-width: thin; scrollbar-color: var(--scrollbar-thumb)
transparent` on `html` and `*` for Firefox. Dialogs, sheets, drawers,
popovers, selects and command lists get `overscroll-behavior: contain` from
the same block. Because the thumb derives from `--foreground`/`--primary`,
**any palette — curated, seed-hue, Geist, or a Homepage-Preservation extract —
recolours the scrollbar with zero extra work.** Enforcement: lint
`scrollbar-rules` (root stylesheet must carry the layer) + verify's
`scrollbar` section (measured probe, both themes, advisory WARN above 10px).

Usage: nothing to import. Any element with `overflow-auto` / `overflow-y-auto`
/ `overflow-x-auto` is covered. For designed scroll regions keep using the
Radix `ScrollArea` primitive.

## 2. The complete shadcn/ui catalog (59 primitives + use-mobile)

All 59 live in `src/components/ui/`, all token-mapped (zero raw hex/RGB, zero
raw palette utilities — lint-proven). The original 46 were audited for v17;
these 13 are the v17 gap fills (hand-scaffolded in upstream style — see the
note at the end of this section):

| File | Exports | Notes |
|---|---|---|
| `button-group.tsx` | ButtonGroup, ButtonGroupText, ButtonGroupSeparator | `orientation` axis; joined radii |
| `combobox.tsx` | Combobox | Popover + Command composition; `options/value/onValueChange/placeholder` |
| `data-table.tsx` | DataTable, DataTableColumnHeader | TanStack Table: sorting, filter, column visibility, pagination |
| `date-picker.tsx` | DatePicker, DatePickerWithRange | Popover + Calendar; Intl formatting (no date-fns dep) |
| `empty.tsx` | Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent | the five-states Empty primitive |
| `field.tsx` | FieldSet, FieldLegend, FieldGroup, Field, FieldContent, FieldLabel, FieldTitle, FieldDescription, FieldSeparator, FieldError | stacked labels by construction; error = destructive subtle pair |
| `input-group.tsx` | InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea | addons share one border + ring |
| `item.tsx` | Item, ItemGroup, ItemSeparator, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions, ItemHeader, ItemFooter | universal list row |
| `kbd.tsx` | Kbd, KbdGroup | key caps |
| `spinner.tsx` | Spinner | currentColor loader |
| `toast.tsx` + `toaster.tsx` + `use-toast.ts` | Toast trio, Toaster, useToast/toast | Radix toast; status variants are subtle pairs. Sonner remains the default for new work |

**CLI note (honest record):** `bun x shadcn@latest add --all` was run in a
scratch copy of the starter. The current registry targets a different
architecture (Base UI primitives, a `cn` package, `@/` aliases) that is
incompatible with this kit's Radix + relative-import conventions, and it would
have regressed the kit's hardened primitives. The gap fills were therefore
hand-scaffolded in upstream (Radix-era) style using the CLI output as the API
reference. The registry's newest AI-chat items (attachment, bubble, marker,
message, message-scroller, direction) are outside the catalog contract and
were not adopted; `native-select` is excluded on principle — the kit bans raw
`<select>` (Blueprint 13).

### Variant / density / radius prop contract (v17)

`Button`, `Badge`, `Card`, `Input`, `Select` (SelectTrigger), `Tabs`
(TabsList), `Dialog` (DialogContent), `Sheet` (SheetContent) and `Table`
accept additive props; **every default is the pre-v17 rendering**:

- `variant`: existing values plus `glass` (translucent card surface +
  `backdrop-blur-[var(--surface-blur)]`), `editorial` (inverted
  foreground/background, Button/Badge/Card), `hairline` (border-strong,
  transparent fill) where the primitive supports them.
- `density`: `compact | comfortable` — padding/height adjustments only.
- `radius`: `sharp | rounded | pill` — `rounded` resolves through
  `--radius-control` (controls) or `--radius-card` (cards/dialogs/tables),
  so a project restyles every component by overriding two tokens:

```css
:root{ --radius-control: 0.25rem; --radius-card: 1rem; --surface-blur: 12px; }
```

```tsx
<Button variant="glass" density="comfortable" radius="pill">Save changes</Button>
<Card variant="hairline" density="compact">…</Card>
<Table variant="editorial" density="compact" radius="rounded">…</Table>
```

Mobile/accessibility invariants hold across the catalog: form controls are
`text-base md:text-sm` (16px on mobile, no iOS focus zoom), targets are
`h-10 md:h-9` minimum on touch, truncated flex children carry `min-w-0`, and
every scrollable popover/list inherits the universal scrollbar.

## 3. v0 suite (`core/components-library/v0/`, React: `components/library/v0/`)

Original re-implementations of the v0/Vercel patterns specified in
`v0-vercel-components-and-craft.md`, now as installable components:

| Component | Key props | Contract |
|---|---|---|
| `CodePreviewCard` | `code, language, title?, variant: void\|porcelain\|hairline\|elevated, showLineNumbers` | copy button flips to Copied (`aria-live`), tabular-nums line numbers, `--syntax-*` tokens with fallbacks |
| `MultiFileCodeViewer` | `files: {name, language, code}[], defaultFile?` | tabbed file header, per-file copy |
| `CommandPalette` | `groups: {label, items: {id, label, hint?, keywords?}[]}[], onSelect, placeholder?` | ⌘K/Ctrl+K global open, full arrow/Enter/Escape keyboard nav, blurred backdrop, thin-scrolled list |
| `CrosshairGrid` | `columns, rows?, showCrosshairs` | 1px hairline grid, 9px `+` registration marks |
| `MetricSparkTile` | `label, value, delta?, deltaTone?, points: number[], chartIndex?` | mono micro-label, tabular-nums figure, ≤28px delta pill, SVG sparkline in `var(--chart-*)` |
| `InteractiveArtifactStage` (alias `InteractivePreviewStage`) | `title?, status?: "streaming"\|"idle"\|"done", children` | Desktop/Tablet/Mobile-375 viewport switch, light/dark polarity toggle, opacity-only status pulse |
| `PromptComposerBar` | `value, onValueChange, onSubmit, chips?, models?, model?, onModelChange?` | auto-growing textarea (thin scrollbar at max-height), removable chips, Select-primitive model picker |
| `ExecutionTraceAccordion` | `steps: {id, label, status, durationMs?, detail?}[]` | collapsible trace rows, tabular-nums duration badges, status subtle pairs |
| `SplitDiffViewer` | `lines: {left?, right?, type}[], mode?: split\|unified` | diff surfaces in `--success-subtle` / `--destructive-subtle` |

```tsx
import { CodePreviewCard } from "@/components/library/v0/CodePreviewCard";
<CodePreviewCard language="tsx" variant="hairline" code={snippet} title="app.tsx" />
```

## 4. Bolt suite (`core/components-library/bolt/`)

| Component | Key props | Contract |
|---|---|---|
| `SplitWorkbenchShell` | `railHeader, rail, tabs: {id, label, content}[], console?, consoleLabel?` | collapsible rail, tabbed canvas, toggleable console drawer; rail becomes an overlay drawer under 768px; every pane thin-scrolled |
| `SpotlightBentoCard` | `glowIntensity: none\|subtle\|vivid, surface: card\|glass\|elevated, spotlight?: boolean` | concentric radii, 1px specular top rim, pointer-tracked border spotlight (hover-capable pointers only) |
| `SpecularGlassPanel` | `surface?, className` | glass surface + specular rim, token blur |
| `SegmentedPillTabs` | `options, value, onValueChange, ariaLabel` | concentric pill switcher (rounded-xl track / rounded-lg pill), sliding indicator on transform |
| `FloatingDockNav` | `items: {id, label, icon, active?}[], onNavigate?` | translucent dock, GPU-only transitions, magnification on hover |
| `PricingTierMatrix` | `tiers: {name, monthly, annual, blurb?, features, flagship?}[], currencies?` | Monthly/Annual toggle with discount badge, currency via the Select primitive (never raw `<select>`), flagship specular accent border |
| `StepProgressCard` | `steps: {id, label, hint?}[], current, onStepChange?` | clickable steps, progress fill on scaleX |
| `StackedToastViewport` | `toasts: {id, title, body?, tone}[], onDismiss?` | `aria-live="polite"` stack, subtle status tints only |
| `SmoothMarqueeStrip` | `speed?, children` | GPU marquee, hover-pause, static grid under reduced motion |

```tsx
import { PricingTierMatrix } from "@/components/library/bolt/PricingTierMatrix";
<PricingTierMatrix tiers={tiers} /> // billing toggle + currency handled inside
```

## 5. Choosing

Primitives for controls and data; v0 suite for AI/dev-tool surfaces (code,
commands, traces, diffs); Bolt suite for workbench shells, pricing and
marketing sections. Kinetic/atmospheric work lives in the Aceternity/Magic UI
kit (`aceternity-magicui-kit.md`) — Tier 1-2 surfaces only, never Tier 0
workspaces.

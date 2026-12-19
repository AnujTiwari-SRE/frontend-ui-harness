# Components Manifest — assemble these, invent nothing

All primitives live in the stack starter under `src/components/ui/` (React/Next) or `components.css` classes (vanilla). Variants use semantic tokens only.

## Component catalogue (v20) — pick ids from the index, never invent one
`core/components-library/catalogue.json` is the machine index of the whole library: **421 components across 26 families** (hero, nav, marquee, stats, features, bento, services, menu, product, gallery, before-after, testimonials, logos, pricing, booking, faq, cta, footer, sticky, announcement, map-hours, team, timeline, comparison, offer, animation-transition), sourced from shadcn (13), v0 (8), Bolt (9), Aceternity (50), Magic UI (41), Skiper (69), 21st (62), Vengeance (89), sections (32), templates (6), vanilla twins (30) and adapters (12). Every entry carries its path, family, frameworks, source, licence, attribution and route (adapted 102 / clean-room 131 / remix 97 / original 73 / distilled-archetype 18 — see `THIRD-PARTY-NOTICES.md`). Human index: `core/components-library/catalogue.md`. Regenerate/verify with `node scripts/build-catalogue.mjs [--check]`; quality-gate with `node scripts/check-catalogue.mjs`. Briefs reference components by catalogue id (`component_plan[].catalogue_id`) and `scripts/enhance-brief.mjs validate --strict` rejects unknown ids. The React starter ships the React suites at `src/components/library/` (with its own `catalogue.json` copy); vanilla twins and framework adapters stay in core only.

**Stack law + import verification (v20.2).** The stack is chosen upfront from the picker — Not specified (default Express + React + Tailwind + Postgres — backend recorded in brief constraints, harness targets React front end, no backend built), HTML/CSS/JS, React + Tailwind, Next.js, Vue, Astro, Svelte — and committed in the brief as `stack` (`not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte`; legacy aliases `react`/`next`/`html` normalised to `react-tailwind`/`nextjs`/`html-css-js`) + `stack_reason`. It persists across regenerate and concept re-rolls; changing it is an explicit brief change (edit + re-validate + re-route the plan), never a silent switch. Per-stack component route + checker evidence: **not-specified** — stack 02 React starter, catalogue `.tsx` imports; Express + Postgres recorded in brief `constraints`, backend not built, harness targets the React front end; evidence = actual imports + `data-component` markers. **react-tailwind** — same stack 02 route and evidence, chosen explicitly. **nextjs** — catalogue `.tsx` originals imported directly (`"use client"` where hooks/state demand it); evidence = actual imports + markers. **vue** — framework adapters (`core/components-library/adapters/*.vue`, proof set; no adapter = clean-room port recorded in the brief, never a silent swap); evidence = actual adapter/port imports + markers. **svelte** — same via `*.svelte` adapters/ports; evidence = actual imports + markers. **astro** — adapters for static sections, React islands (`client:*`) for interactive catalogue components; evidence = actual adapter/island imports + markers. **html-css-js** — vanilla twins included in the page; evidence = twin inclusion (twin markup/CSS/JS present), marker, and behaviour wired. **Plain-HTML answer:** the twins are genuine ports of the catalogue components (markup/CSS/JS, token-driven, behaviour included), not lookalike hand-rolls. Web-component wrappers around twins are an optional future route, not required today. On every stack, marker-only FAILS import verification, and `data-component="<catalogue-id>"` markers remain required on the component root.

**Source-mix quota (v20.2).** A component plan draws >=40% of its planned ids from vengeance/skiper/twentyfirst — or vanilla twins whose catalogue lineage traces to those sources — and includes >=1 shadcn primitive when interactive families are planned. The quota keeps plans anchored in the deep suites instead of defaulting to generic sections. Exceptions are declared in the brief as `source_mix_exceptions: [{rule, reason}]` and surface in `brief_audit`; an undeclared shortfall fails validation. Never silent.

**Pick by looking (v20.2).** `examples/catalogue-gallery/` renders the catalogue for visual selection: browse by family/source, shortlist what actually fits the brief's concept scene, then record the chosen ids in `component_plan`. The gallery is a selection aid — `catalogue.json` stays the index of record, and quota, stack-route and import-verification gates apply to gallery picks exactly as to index picks.

## Primitives (React / Next.js — import paths are exact)
| Component | Import | Variants / props |
|---|---|---|
| Button | `@/components/ui/button` (react: `../components/ui/button`) | variant: default \| secondary \| outline \| ghost \| destructive; size: sm \| default \| lg; disabled; type |
| Card | same folder `/card` | Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter |
| Input | `/input` | type, placeholder (real instruction, never filler), aria-invalid, disabled |
| Label | native `<label htmlFor>` | always paired with a control id |
| Badge | `/badge` | variant: default \| secondary \| success \| warning \| destructive \| outline |
| Skeleton | `/skeleton` | className for size only (bg-muted) |
| Table | `/table` | Table, TableHeader, TableBody, TableRow, TableHead, TableCell |
| Tabs | `/tabs` | Tabs, TabsList, TabsTrigger, TabsContent; value/defaultValue; keyboard arrows native to buttons |
| Dialog (FormDialog pattern) | `/dialog` | native `<dialog>` wrapper: open, onClose, title, description, children, footer; Escape + backdrop close, focus returns to trigger |

## Golden components (copy their patterns, do not redesign them)
| Component | File (react / next) | Contract |
|---|---|---|
| AppShell | `src/components/golden/AppShell.tsx` / `components/golden/AppShell.tsx` | props: title, nav items, children; owns sidebar/topbar + theme toggle |
| MetricCard | `.../MetricCard.tsx` | props: label, value, delta, deltaLabel; delta coloured by token + arrow icon + text (never colour alone) |
| DataTable | `.../DataTable.tsx` | props: rows of {id, customer, plan, status, amount}; sortable Amount header; status Badge |
| FormDialog | `.../FormDialog.tsx` | props: open, onClose, onSubmit; labelled Name/Email/Plan fields with error text |
| StateViews | `.../StateViews.tsx` | exports Loading, Empty ({onAction}), Error ({onRetry}) — used by every data view |

## Golden layout & operational components (v5 — 11 core Golden components total)

## Golden v0 interactive & precision components (v9 — 9 more, 38 Golden files per main stack)
Theme presets live in `core/themes/` (`vercel-mono`, `linear-indigo`) — apply via apply-theme; `new-project --theme <name>` scaffolds with one.

## Golden public chrome, widgets & error states (v8 — 12 more, 29 Golden files per main stack)
Also in every main stack: `lib/theme.tsx` (ThemeProvider + useTheme: light/dark/system, localStorage, matchMedia listener, .dark + data-theme sync; the FOUC inline script in the HTML head applies the stored theme pre-paint) and `components.json` (shadcn CLI config: new-york style, slate base, cssVariables, per-stack css path and rsc flag, @/ aliases). Rich fixtures live in data.ts (rows, chartSeries, kpis, notifications, siteNav, footerLinkGroups). Public metadata: semantic title + description + OpenGraph, public/robots.txt, public/llms.txt (optional machine-readable index for AI/coding agents, not a ranking factor).
The 7 above plus ChartCard, MotionPrimitives, FormDialog (RHF + Zod) and DataTable (TanStack Table) in the v4 table below are the component set; these 4 v5 additions own page layout and operational surfaces. Vanilla equivalents: `.page-header`, `.split-workspace` / `.split-main` / `.split-scroll` / `.split-composer` / `.split-inspector`, `.alert-surface` (+ `.warning` / `.destructive` / `.success`), `.activity-timeline` in stack 01 `components.css`.

| Component | File | Contract |
|---|---|---|
| PageHeader | `.../PageHeader.tsx` | props: title, status? ("live" \| "idle" \| "warning" \| "error" — status dot), statusLabel?, context? (string[] — monospace badges), children (right-aligned actions / theme-toggle slot). Full-width sticky bar `h-14 border-b border-border bg-card/85 backdrop-blur px-4 sm:px-6`. Always above multi-column workspaces |
| SplitWorkspace | `.../SplitWorkspace.tsx` | props: children (primary pane), inspector? (right rail), composer? (bottom bar). `grid lg:grid-cols-[1fr_360px] min-h-[calc(100vh-3.5rem)]`; primary pane scrolls (`overflow-y-auto p-4 sm:p-6 space-y-6`); composer pinned `data-sticky-composer shrink-0 border-t bg-card p-4`; inspector `border-l bg-surface p-5 space-y-6` full height |
| AlertSurface | `.../AlertSurface.tsx` | props: variant ("info" \| "warning" \| "destructive" \| "success"), title, children?, actions?. `bg-<variant>-subtle border-<variant>-border text-foreground` + 3px left accent bar + variant icon. NEVER a solid status fill — this component replaces hand-rolled alert boxes and flooded rows |
| ActivityTimeline | `.../ActivityTimeline.tsx` | props: events: TimelineEvent[] { id, time (string, rendered tabular-nums in the left gutter), category, categoryVariant?, summary, resource? (truncated monospace chip), details? (expandable), severity? ("routine" \| "warning" \| "error"), actionLabel?, onAction? }. Row actions are hover/focus-revealed on routine items and always visible on warning/error items |
| Kbd | `.../Kbd.tsx` | semantic <kbd> shortcut pill: border bg-surface, mono 11px tabular-nums |
| CopyButton | `.../CopyButton.tsx` | clipboard copy with 1500ms Copy -> Check feedback, aria-label names the value |
| CommandPalette | `.../CommandPalette.tsx` | Cmd+K/Ctrl+K CommandDialog launcher (pages + actions, Kbd shortcuts) + CommandTrigger (data-command-trigger search button); mount the palette ONCE per shell — AppShell and PageHeader both ship trigger + palette, so when composing them together keep one palette mount |
| ResponsiveDialog | `.../ResponsiveDialog.tsx` | useIsMobile switch: Dialog >= 768px, bottom Drawer with safe-area padding < 768px |
| BentoGrid | `.../BentoGrid.tsx` | BentoGrid (md:grid-cols-6) + BentoCard (span 2/3/4/6, eyebrow, optional tabular-nums metric, interactive preview slot) |
| FilterBar | `.../FilterBar.tsx` | debounced search Input, Popover facet filters with count Badges, removable pills, Reset; controlled, plugs above DataTable/ListDetailPage |
| InlineEditableText | `.../InlineEditableText.tsx` | click/Enter to edit, Enter/blur commit, Escape revert, hover-border affordance |
| CodePreviewCard | `.../CodePreviewCard.tsx` | segmented Preview/Code Tabs, CopyButton, bg-surface code pane with tabular-nums line numbers |
| PromptComposer | `.../PromptComposer.tsx` | auto-growing prompt Textarea (text-base md:text-sm), attachment slot, mode Badge, suggestion chips, Enter submit / Shift+Enter newline, data-sticky-composer |
| BrandMark | `.../BrandMark.tsx` | dual-theme brand lockup: lightSrc/darkSrc image pair (each shown only in its theme) or the built-in token-coloured vector mark + wordmark |
| SiteHeader | `.../SiteHeader.tsx` | sticky public top bar (h-16, bg-background/85 backdrop-blur): BrandMark, active nav (siteNav from data), mobile Sheet drawer, theme toggle (useTheme), Sign in + Start free CTAs |
| SiteFooter | `.../SiteFooter.tsx` | multi-column footer on bg-surface: BrandMark, footerLinkGroups from data, StatusWidget slot (children override), legal row |
| ProseLayout | `.../ProseLayout.tsx` | legal/docs shell: eyebrow Badge, fluid H1 (--text-h1), tabular-nums updated date, sticky desktop TOC, max-w-prose reading column; composes SiteHeader/SiteFooter |
| NotificationBell | `.../NotificationBell.tsx` | Popover notification center: unread Badge, ScrollArea feed from data.notifications, tabular-nums relative times, Mark all as read |
| FileDropzone | `.../FileDropzone.tsx` | keyboard-accessible drag-drop uploader: extension + 10 MB validation, AlertSurface errors, per-file Progress, removable preview cards |
| HoldingState | `.../HoldingState.tsx` | centered holding screen (verification/waitlist/pending): icon disc, title, description, CTA slot |
| StatusWidget | `.../StatusWidget.tsx` | rounded-full operational status pill: operational/degraded/outage/maintenance dot + label + optional tabular-nums latency |
| HeroIllustration | `.../HeroIllustration.tsx` | theme-adaptive geometric SVG (data-illustration), colours strictly var(--primary/--primary-subtle/--card/--border/--chart-1..3) |
| RouteErrorBoundary | `.../RouteErrorBoundary.tsx` | class error boundary + RouteErrorFallback (AlertSurface + real message + retry). Next: app/error.tsx renders the fallback; TanStack: root errorComponent |
| NotFoundState | `.../NotFoundState.tsx` | branded 404 on HoldingState (SearchX icon, Back to overview). Next: app/not-found.tsx; TanStack: root notFoundComponent |
| ForbiddenState | `.../ForbiddenState.tsx` | branded 403 on HoldingState (ShieldAlert icon, access explanation, Back to overview) |

## Vanilla HTML/CSS/JS equivalents
`.btn .btn-primary .btn-secondary .btn-ghost`, `.card`, `.input`, `.badge .badge-success .badge-warning .badge-destructive`, `.table`, `.dialog`, `.skeleton`, sections in `index.html`: `#app-shell #metric-grid #data-table #form-dialog #state-views`. Icons: `<svg class="icon"><use href="icons.svg#arrow-right"/></svg>` from the local sprite only.

## Other stacks
04 Vue/Nuxt: shadcn-vue (Reka) equivalents, same prop contracts, plus catalogue framework adapters where they exist. 05 Svelte: shadcn-svelte (Bits) plus catalogue adapters. 06 Angular: Material/Spartan mapped to tokens. 07 Astro: catalogue adapters for static sections, React islands for interactive catalogue components, vanilla classes otherwise. 08 Remix/Solid/Qwik: framework port of the React primitives. 09 Expo: React Native Reusables. 10 Bootstrap/MUI/AntD/Chakra: theme fed from tokens.json. In every case: same tokens, same 5 states, same copy rules — and the v20.2 stack law above (brief `stack` + `stack_reason`, import verification, source-mix quota).

## Interactive primitives added in v3 (React / Next.js — Radix + Sonner)
All in `src/components/ui/` (react) or `components/ui/` (next). Next.js copies are `"use client"`. Styled ONLY with semantic tokens.

| Component | File | Exports | Key props / usage |
|---|---|---|---|
| Dialog | `ui/dialog.tsx` | Dialog, DialogTrigger, DialogClose, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription | Radix Dialog. `<Dialog open onOpenChange><DialogContent><DialogHeader><DialogTitle>…` — focus trap, Escape, portal built in |
| Tabs | `ui/tabs.tsx` | Tabs, TabsList, TabsTrigger, TabsContent | Radix Tabs: `<Tabs defaultValue="a"><TabsList><TabsTrigger value="a">…` arrow-key nav built in |
| Select | `ui/select.tsx` | Select, SelectValue, SelectTrigger, SelectContent, SelectItem, SelectLabel | Radix Select: `<Select value onValueChange><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="…">` |
| DropdownMenu | `ui/dropdown-menu.tsx` | DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup | `<DropdownMenu><DropdownMenuTrigger asChild><Button>…</Button></DropdownMenuTrigger><DropdownMenuContent align="end">…` |
| Sheet | `ui/sheet.tsx` | Sheet, SheetTrigger, SheetClose, SheetContent ({side: left\|right}) | Radix Dialog as drawer: mobile nav + detail drawers |
| Popover | `ui/popover.tsx` | Popover, PopoverTrigger, PopoverContent ({align, sideOffset}) | Radix Popover |
| Tooltip | `ui/tooltip.tsx` | TooltipProvider, Tooltip, TooltipTrigger, TooltipContent | Wrap the app once in TooltipProvider (AppShell already does) |
| Textarea | `ui/textarea.tsx` | Textarea | native textarea, token classes, aria-invalid support |
| Label | `ui/label.tsx` | Label | Radix Label, htmlFor pairs with control id |
| Checkbox | `ui/checkbox.tsx` | Checkbox | Radix Checkbox: checked, onCheckedChange (boolean \| "indeterminate") |
| Switch | `ui/switch.tsx` | Switch | Radix Switch: checked, onCheckedChange (boolean) |
| Toast | `ui/toast.tsx` + `ui/toaster.tsx` | toast (sonner), Toaster | `<Toaster/>` is mounted by AppShell. Call `toast.success(msg, { description })` / `toast.error(...)`; variants are semantic (success/warning/destructive via sonner types + token classes) |
| Button (upgraded) | `ui/button.tsx` | Button, buttonVariants | now supports `asChild` (Radix Slot) for Trigger composition |

Golden updates: `AppShell` uses Sheet (mobile drawer), DropdownMenu (account), Tooltip (theme toggle, carries `data-theme-toggle`), and mounts Toaster. `FormDialog` uses Label + Select + Textarea + Switch + Checkbox and fires a success toast on submit. The page's Add-customer button carries `data-dialog-trigger` for verify.mjs.

## Vanilla equivalents (stack 01)
Classes in `components.css`: `.select`, `.textarea`, `.switch` (checkbox with role="switch"), `.check`, `.drawer` (native `<dialog>` slide-over, Escape/backdrop close), `.popover-menu` (native Popover API + fallback), `.toast-region` / `.toast` / `.toast-warning` / `.toast-destructive` (role="status", aria-live="polite", `showToast(msg, variant)` in app.js). Markup anchors: `#nav-drawer`, `#account-menu`, `#toast-region`, `[data-theme-toggle]`, `[data-dialog-trigger]`.

## v4 additions — Motion, Charts, Forms, Grids (React / Next.js / TanStack Start)

| Piece | File | Contract |
|---|---|---|
| ChartContainer / ChartTooltip / ChartTooltipContent | `components/ui/chart.tsx` | props: config (Record<key, {label, color: var(--chart-N)}>), className; renders data-chart wrapper with min-h-[240px] + ResponsiveContainer. Tooltip content is token-styled with tabular-nums |
| ChartCard | `components/golden/ChartCard.tsx` | Multi-series AreaChart (growth/scale), role="img" + aria-label + text summary, grid stroke var(--border), animation disabled under reduced motion |
| MotionPrimitives | `components/golden/MotionPrimitives.tsx` | MotionReveal ({immediate?} — whileInView once/"some", or instant for above-fold), MotionStagger + MotionStaggerItem (stagger 0.06, total <= 350ms), KineticCounter ({value, format} tabular-nums, snaps under reduced motion), VectorPathDraw (token strokes, lint-ui-allow-svg annotated) |
| FormDialog (RHF + Zod) | `components/golden/FormDialog.tsx` | Pattern: z.object schema + zodResolver + useForm; Controller for Select/Switch/Checkbox; register for text fields; errors via formState.errors with aria-invalid + aria-describedby + role="alert"; submit disabled while isSubmitting; toast.success on success |
| DataTable (TanStack Table) | `components/golden/DataTable.tsx` | Pattern: useReactTable + ColumnDef[]; sorting (Amount header), global search filter, status column facet filter, pagination (pageSize 3) with Previous/Next + page count, filtered-empty state with a Clear-filters recovery action |

Motion rules live in skills/ui-motion/SKILL.md; chart rules in core/DESIGN.md (Data Visualization) and rulebook 26. Apps are wrapped in <MotionConfig reducedMotion="user"> (React: main.tsx; Next: components/MotionProvider.tsx; TanStack Start: __root shell).

---

## 46-component contract (all main stacks: 02, 03, 11)

Every main stack ships the full 46-file `components/ui/` set with identical file names and exports. The 28 components below were added in the components pass; import paths are `@/components/ui/<name>` in Next.js and relative (`../ui/<name>` from golden, `./<name>` inside ui) in React and TanStack Start. Variants use class-variance-authority; all classes are semantic tokens only.

- **accordion** — `@/components/ui/accordion` — exports: Accordion, AccordionItem, AccordionTrigger, AccordionContent
- **alert** — `@/components/ui/alert` — exports: Alert, AlertTitle, AlertDescription
- **alert-dialog** — `@/components/ui/alert-dialog` — exports: AlertDialog, AlertDialogPortal, AlertDialogOverlay, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction
- **aspect-ratio** — `@/components/ui/aspect-ratio` — exports: AspectRatio
- **avatar** — `@/components/ui/avatar` — exports: Avatar, AvatarImage, AvatarFallback
- **breadcrumb** — `@/components/ui/breadcrumb` — exports: Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis
- **calendar** — `@/components/ui/calendar` — exports: Calendar, CalendarDayButton
- **carousel** — `@/components/ui/carousel` — exports: type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext
- **collapsible** — `@/components/ui/collapsible` — exports: Collapsible, CollapsibleTrigger, CollapsibleContent
- **command** — `@/components/ui/command` — exports: Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator
- **context-menu** — `@/components/ui/context-menu` — exports: ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuGroup
- **drawer** — `@/components/ui/drawer` — exports: Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription
- **form** — `@/components/ui/form` — exports: useFormField, Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField
- **hover-card** — `@/components/ui/hover-card` — exports: HoverCard, HoverCardTrigger, HoverCardContent
- **input-otp** — `@/components/ui/input-otp` — exports: InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator
- **menubar** — `@/components/ui/menubar` — exports: Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator, MenubarLabel, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem
- **navigation-menu** — `@/components/ui/navigation-menu` — exports: navigationMenuTriggerStyle, NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuContent, NavigationMenuTrigger, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport
- **pagination** — `@/components/ui/pagination` — exports: Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis
- **progress** — `@/components/ui/progress` — exports: Progress
- **radio-group** — `@/components/ui/radio-group` — exports: RadioGroup, RadioGroupItem
- **resizable** — `@/components/ui/resizable` — exports: ResizablePanelGroup, ResizablePanel, ResizableHandle
- **scroll-area** — `@/components/ui/scroll-area` — exports: ScrollArea, ScrollBar
- **separator** — `@/components/ui/separator` — exports: Separator
- **sidebar** — `@/components/ui/sidebar` — exports: Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset
- **slider** — `@/components/ui/slider` — exports: Slider
- **sonner** — `@/components/ui/sonner` — exports: Toaster
- **toggle** — `@/components/ui/toggle` — exports: Toggle, toggleVariants
- **toggle-group** — `@/components/ui/toggle-group` — exports: ToggleGroup, ToggleGroupItem

Notes: `sonner.tsx` is the canonical toast wrapper (exports `Toaster`); the old `toast.tsx`/`toaster.tsx` stubs were consolidated into it, so importers use `ui/sonner` and `toast` comes from the `sonner` package. `sidebar.tsx` needs the `use-mobile` hook (`hooks/use-mobile`) and maps its sidebar colours onto the harness tokens (`bg-surface`, `bg-accent`, `ring-ring`). `calendar.tsx` uses react-day-picker v9; `command.tsx` uses cmdk; `drawer.tsx` uses vaul; `carousel.tsx` uses embla-carousel-react; `resizable.tsx` uses react-resizable-panels v4; `input-otp.tsx` uses input-otp; `form.tsx` pairs with react-hook-form. Button contract (reference): default h-9 px-4, sm h-8 px-3, lg h-10 px-8, icon h-9 w-9. Card contract: rounded-xl border bg-card shadow, header/content p-6 (content pt-0).

## Golden page patterns (13 per main stack)

The original 7 (AppShell, MetricCard, DataTable, FormDialog, ChartCard, StateViews, MotionPrimitives) plus 6 page patterns, assembled only from the manifest primitives above. Every data view routes through StateViews (Loading / Empty with action / Error with onRetry).
- **LandingPage** — marketing page: header, hero (max-w-7xl, py-24), feature rows, social proof, pricing teaser, CTA band, footer. No bento grid, no gradient hero.
- **AuthFlow** — login / signup / forgot-password modes in one card; react-hook-form + Zod, aria-described errors, submitting state, success state per mode.
- **DashboardPage** — AppShell + MetricCard row + ChartCard + DataTable with switchable loading / empty / error states via StateViews.
- **ListDetailPage** — searchable, status-filterable, sortable invoice list with pagination beside a detail panel; filtered-empty state clears filters via StateViews.Empty.
- **SettingsPage** — Tabs for Profile (form + Select), Appearance (theme Switch wired to the document class), Notifications (Switch list), Danger zone (destructive Dialog confirm).
- **OnboardingWizard** — 3 steps (Workspace, Plan radio cards, Invite) with Progress, per-step validation and error text, back/next, and a completion state.
- Routes wired in every main stack: `/dashboard`, `/settings`, `/landing`, `/auth`, `/customers`, `/onboarding` (React: path switch in App.tsx; Next.js: app router pages; TanStack Start: file routes).

## Unified library (v17 — suites + templates, React stacks)

Canonical source `core/components-library/`; React starters carry it at
`src/components/library/`. All items are original token-driven
re-implementations (contracts: `core/references/shadcn-v0-bolt-component-kit.md`
and `core/references/aceternity-magicui-kit.md`).

- **Primitives are now 59** in `src/components/ui/` — the full shadcn/ui
  catalog. v17 gap fills: `button-group`, `combobox`, `data-table`,
  `date-picker`, `empty`, `field`, `input-group`, `item`, `kbd`, `spinner`,
  `toast` (+ `toaster`, `use-toast`). `Button`, `Badge`, `Card`, `Input`,
  `Select`, `Tabs`, `Dialog`, `Sheet`, `Table` accept additive
  `variant`/`density`/`radius` props driven by `--radius-control`,
  `--radius-card`, `--surface-blur` (defaults unchanged).
- **v0 suite** (`library/v0/`, 8 files): CodePreviewCard, MultiFileCodeViewer,
  CommandPalette, CrosshairGrid (+ MetricSparkTile), InteractiveArtifactStage,
  PromptComposerBar, ExecutionTraceAccordion, SplitDiffViewer.
- **Bolt suite** (`library/bolt/`, 9 files): SplitWorkbenchShell,
  SpotlightBentoCard, SpecularGlassPanel, SegmentedPillTabs, FloatingDockNav,
  PricingTierMatrix, StepProgressCard, StackedToastViewport, SmoothMarqueeStrip.
- **Aceternity suite** (`library/aceternity/`, 50 files) and **Magic UI suite**
  (`library/magicui/`, 41 files): full checklists in the aceternity-magicui
  reference — every signature item shadcn lacks, Tier 1-2 surfaces only.
- **Templates** (`library/templates/{aceternity,magicui}/`, 6 files):
  agency landing, product launch, studio portfolio, dev-tools landing,
  mobile app, open-source showcase — compositions of the suites, no
  duplicated component code.
- **Vanilla** (`library/vanilla/`, 5 files): code-preview-card,
  command-palette-list, marquee, magic-card-spotlight, floating-dock as
  standalone HTML/CSS/JS; the universal scrollbar is pure CSS (tokens.css).
- **Universal scrollbar (v17):** `--scrollbar-*` tokens + global rules in
  tokens.css cover root + every scroll container in every stack; lint
  `scrollbar-rules` and verify's `scrollbar` section enforce it.

## ThemeToggle (v20.6.1 default law)
Catalogue `sections-theme-toggle` (React) + vanilla twin
`vanilla/sections-theme-toggle.html` + Vue/Svelte/Astro adapters.
Binary light/dark toggle: `data-theme-toggle`, `aria-pressed`,
`aria-label` naming the next state, Lucide Sun/Moon, system-first,
persisted `localStorage "theme"`, pre-paint script, `.dark` +
`data-theme` synced, ≥44px touch target, visible at 320/390.
Every shell/header mounts it; brief `theme{mode,default_theme,
rationale}` (`single-explicit`+rationale only opt-out). Responsive
law: brief `responsive{...}`, check-responsive + verify matrix.

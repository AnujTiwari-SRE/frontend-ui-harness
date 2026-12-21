# Blueprint Router — Auto-Routing Pre-Built Master Prompt Library

## The Default-Unless-Overridden Law

Whenever a user requests any screen, page, dashboard, component, or UI refactor **without explicitly specifying** custom colors, fonts, spacing, or component anatomy, the agent MUST automatically load and execute:

1. `00-visual-craft-baseline.md` — ALWAYS, for every UI task, no exceptions.
2. Exactly **1 Page/Workspace Blueprint** (`01`–`12`) matching the requested screen archetype.
3. **1–3 Component/Polish Blueprints** matching each key interactive widget on the screen, chosen from `13`–`32` plus the opt-in blueprints `34`, `35`, `37`, `39`. The range is never written as a contiguous `13–37`: `33` and `36` sit numerically inside it but are contracts beside the cap (below), not component slots.
4. **Contracts beside the cap (always-on, not counted in the 1–3):** `33-editor-agent-hygiene-contract.md` (editor/agent-friendly hygiene) and `36-ai-rules-digest-contract.md` (generated AI_RULES digest). Contracts never displace a component slot, need no trigger phrase, and their Section 8 is audited like every active blueprint — beside-cap never means unaudited.

Opt-in blueprints `34` (GSAP/Motion choreography), `35` (Triplex/R3F 3D scenes), `37` (distilled 3D hero / optional Spline embed), and `39` (parallax layer planning — transparent depth-layer scenes) count toward the 1–3 and load ONLY on their explicit trigger phrases or a validated-brief declaration — never by default, never because a page merely has animation or a hero. Blueprints `00`–`32` are frozen: this router adds slots around them, it does not renumber or rewrite them. Palette selection is the v18 behaviour (curated presets + bespoke seed-hue) and is untouched by 33–37.

The agent states its selection before building (ui-architect plan line: `Active Blueprints: 00 + <page> + <components> · Contracts: 33, 36`), implements all 8 sections of every selected blueprint and contract, and audits the result against Section 8 of each one before finishing (ui-verify). Silence about design details is consent to the blueprints — never an invitation to improvise a wireframe.

## Override Precedence (highest first)

1. The user's explicit instruction in this conversation ("use a red primary", "make it playful").
2. The project's own `DESIGN.md` / `tokens.css` decisions already in the repo.
3. The validated brief (`art_direction` / quota / concept / stack / facts ledger) for this build.
4. The matched Blueprint (`01`–`39` as routed, contracts `33`/`36` included) for this screen or component.
5. The Baseline (`00-visual-craft-baseline.md`) for everything else.

There is no MCP tier and no remote-brief tier in this chain. The generated `AI_RULES.md` digest (Contract 36) ranks below the validated brief and `tokens.css`: on conflict, brief + tokens win and the digest is regenerated. Facts enter through the facts ledger (known/inferred/assumed, assumed badged) — never as an immutable external tier. An override replaces only the detail it names. Every other rule in the active blueprints still applies.

## Intent-to-Blueprint Routing Table

| User intent / phrases | Page blueprint | Component & polish blueprints |
|---|---|---|
| dashboard / analytics / ops / admin home / metrics overview | 01 | 14, 15, 16, 24 |
| CI board / pipeline console / code review surface / runner fleet / devtool product board redesign | 38 | 14, 15, 17, 23, 31 |
| incident room / war room / SRE console / replay / on-call | 02 | 13, 17, 30, 31 |
| landing page / marketing site / homepage / product site | 03 | 24, 26, 27 |
| pricing / plans / billing / subscription / invoices | 04 | 15, 18, 25 |
| login / sign up / auth / onboarding / wizard / get started | 05 | 18, 19, 25 |
| settings / preferences / workspace admin / account / security | 06 | 13, 18, 21, 22 |
| inbox / CRM / list-detail / master-detail / support queue | 07 | 15, 17, 20 |
| AI chat / copilot / agent playground / assistant UI | 08 | 14, 23, 27 |
| kanban / board / issue tracker / project tracker / tasks | 09 | 15, 19, 25 |
| docs / documentation / changelog / blog / legal / privacy / terms | 10 | 14, 23, 26 |
| shop / store / catalog / marketplace / product page / cart | 11 | 15, 19, 22, 25 |
| portfolio / profile / personal site / showcase | 12 | 24, 26, 30 |
| dropdown / select / combobox / picker / menu | (page in context) | 13, 25 |
| command palette / ⌘K / global search / quick actions | (page in context) | 14 |
| table / data grid / list with filters / export | (page in context) | 15, 24 |
| chart / graph / analytics card / sparkline / KPI tile | (page in context) | 16, 24 |
| timeline / activity feed / audit log / event stream / history | (page in context) | 17, 30 |
| form / validation / signup form / stepper / multi-step | (page in context) | 18, 13 |
| modal / dialog / drawer / bottom sheet / confirm | (page in context) | 19, 25 |
| sidebar / header / navigation / app shell / layout | (page in context) | 20, 14 |
| toast / notification / alert / banner / bell | (page in context) | 21 |
| upload / dropzone / file picker / attachments / media | (page in context) | 22, 25 |
| code block / logs / terminal / diff / snippet | (page in context) | 23, 17 |
| loading / skeleton / empty state / error page / 404 / 403 | (page in context) | 25, 19 |
| theme / dark mode / colors / palette / branding | (page in context) | 26, 00 |
| animation / motion / transitions / micro-interactions | (page in context) | 27, 28 |
| scroll story / pinned section / scrub / kinetic type / GSAP / ScrollTrigger / SplitText | (page in context, usually 03/12) | 34 (opt-in; 27 still governs micro-interactions) |
| 3D scene / WebGL / Three.js / react-three-fiber / R3F / 3D product stage / Triplex | (page in context, usually 03/12) | 35 (opt-in; catalogue ThreeUI first if canvas-lite suffices) |
| 3D hero / Spline / interactive 3D landing hero / user-supplied scene.splinecode | (page in context, usually 03) | 37 (opt-in; distilled poster hero by default, Spline only as disclosed user embed) |
| parallax scene / parallax story / layered parallax / depth layers / transparent layers / nano-banana | (page in context, usually 03/12) | 39 (opt-in; scene/layer plan in brief `parallax_plan` before assets, zero-spend SVG/canvas default, paid BYOK Gemini only with recorded cost ack) |
| mobile / responsive / PWA / touch / safe areas | (page in context) | 28, 19 |
| calendar / date picker / scheduling / booking / time slots | (page in context) | 29, 13, 18 |
| presence / avatars / collaborators / who is online / live users | (page in context) | 30, 21 |
| approval / review pipeline / prove / verify / deploy gate | (page in context) | 31, 18, 21 |
| redesign / fix this UI / polish / make it look better / glow-up | (matching page) | 32, 26, 25 |

Contracts `33` and `36` have no intent rows: they are always-on beside the cap (see the Default Law), not routed by phrase. The component lists in page rows are candidates, not a shopping list — select the 1–3 that match the widgets actually on the screen.

## Resolution Rules

- A request naming a full screen ("build an incident room") routes by the page rows first, then adds every component row whose widget appears in that page blueprint's anatomy — capped at 3 component/opt-in blueprints total.
- A request naming only a component ("make a dropdown") keeps the current page context (or Baseline alone if there is none) and adds the component rows.
- "Redesign / fix / polish" always adds `32` plus the page blueprint matching the existing screen's archetype.
- When two page blueprints could match, pick the one whose Section 1 trigger phrases are closest to the user's words, and name the runner-up in the plan line.
- Opt-in blueprints (`34`, `35`, `37`, `39`) load only on an explicit trigger phrase above or a validated-brief declaration (e.g. the orchestrated moment is a pinned stage, an R3F scene, a 3D hero, or a layered parallax scene). They count toward the 1–3 cap; if loading one would exceed the cap, it displaces the least relevant component blueprint and the plan line says so.
- Motion split: `27` owns micro-interactions, `34` owns scroll/kinetic choreography, one engine per element per property (Blueprint 34 Section 5). A landing page with ordinary reveals routes `27`, not `34`; a pinned/scrubbed/kinetic landing routes `34` (plus `27` only if a cap slot remains).
- 3D split: catalogue ThreeUI component first for canvas-lite decoration; `35` for real R3F geometry/scene work; `37` for a 3D hero (distilled poster-first by default, Spline only when the user supplies a scene or explicitly opts in after disclosure). Only one of `34`/`35`/`37`/`39` owns a given viewport's orchestrated moment.
- Parallax split: an ordinary parallax band or scroll reveal routes `27`/`34`; `39` loads only for planned transparent depth-layer scenes (z-scene/z-mid/z-near planes, text-safe zones, pixel-contrast readability). The brief's `parallax_plan` validates before any asset exists; the asset route is zero-spend SVG/canvas by default and paid BYOK Gemini only with a recorded cost ack (no free tier — never entered silently).
- Contracts `33`/`36` are always-on beside the cap on every build; on non-React stacks their JSX-specific rules degrade explicitly and are labelled in the build report, never silently skipped.
- Never vendor GSAP, Spline runtime/viewer code, or three.js into the kit, templates, or generated projects: each enters a user project only as that project's own npm dependency, with notices (Blueprints 34/35/37).
- Blueprints live in `core/blueprints/` in the kit and are mirrored to `skills/ui-builder/blueprints/`; agents read whichever copy their install provides. Both copies are identical — never edit one without the other.

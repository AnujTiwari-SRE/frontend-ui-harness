# Blueprint Router — Auto-Routing Pre-Built Master Prompt Library

## The Default-Unless-Overridden Law

Whenever a user requests any screen, page, dashboard, component, or UI refactor **without explicitly specifying** custom colors, fonts, spacing, or component anatomy, the agent MUST automatically load and execute:

1. `00-visual-craft-baseline.md` — ALWAYS, for every UI task, no exceptions.
2. Exactly **1 Page/Workspace Blueprint** (`01`–`12`) matching the requested screen archetype.
3. **1–3 Component/Polish Blueprints** (`13`–`32`) matching each key interactive widget on the screen.

The agent states its selection before building (ui-architect plan line: `Active Blueprints: 00 + <page> + <components>`), implements all 8 sections of every selected blueprint, and audits the result against Section 8 of each one before finishing (ui-verify). Silence about design details is consent to the blueprints — never an invitation to improvise a wireframe.

## Override Precedence (highest first)

1. The user's explicit instruction in this conversation ("use a red primary", "make it playful").
2. The project's own `DESIGN.md` / `tokens.css` decisions already in the repo.
3. The matched Blueprint (`01`–`32`) for this screen or component.
4. The Baseline (`00-visual-craft-baseline.md`) for everything else.

An override replaces only the detail it names. Every other rule in the active blueprints still applies.

## Intent-to-Blueprint Routing Table

| User intent / phrases | Page blueprint | Component & polish blueprints |
|---|---|---|
| dashboard / analytics / ops / admin home / metrics overview | 01 | 14, 15, 16, 24 |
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
| mobile / responsive / PWA / touch / safe areas | (page in context) | 28, 19 |
| calendar / date picker / scheduling / booking / time slots | (page in context) | 29, 13, 18 |
| presence / avatars / collaborators / who is online / live users | (page in context) | 30, 21 |
| approval / review pipeline / prove / verify / deploy gate | (page in context) | 31, 18, 21 |
| redesign / fix this UI / polish / make it look better / glow-up | (matching page) | 32, 26, 25 |

## Resolution Rules

- A request naming a full screen ("build an incident room") routes by the page rows first, then adds every component row whose widget appears in that page blueprint's anatomy.
- A request naming only a component ("make a dropdown") keeps the current page context (or Baseline alone if there is none) and adds the component rows.
- "Redesign / fix / polish" always adds `32` plus the page blueprint matching the existing screen's archetype.
- When two page blueprints could match, pick the one whose Section 1 trigger phrases are closest to the user's words, and name the runner-up in the plan line.
- Blueprints live in `core/blueprints/` in the kit and are mirrored to `skills/ui-builder/blueprints/`; agents read whichever copy their install provides. Both copies are identical — never edit one without the other.

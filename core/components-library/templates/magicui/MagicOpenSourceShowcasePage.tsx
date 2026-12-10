import { ArrowUpRight, BookOpen, Bug, GitFork, Heart, Scale, Star } from "lucide-react";
import { FileTree } from "../../magicui/FileTree";
import { BorderBeam } from "../../magicui/BorderBeam";
import { NumberTicker } from "../../magicui/NumberTicker";
import { CodePreviewCard } from "../../v0/CodePreviewCard";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";

/*
 * MagicOpenSourceShowcasePage — project page for Tessellate, an open-source
 * data grid library for the browser, maintained by two people and a rota of
 * contributors. Sections: stats header, repository file tree + code preview,
 * border-beam feature cards, changelog, footer.
 */

const STATS = [
  { icon: <Star className="h-4 w-4" />, value: 8941, suffix: "", label: "GitHub stars" },
  { icon: <GitFork className="h-4 w-4" />, value: 612, suffix: "", label: "Forks" },
  { icon: <BookOpen className="h-4 w-4" />, value: 148, suffix: "", label: "Contributors since 2021" },
  { icon: <Bug className="h-4 w-4" />, value: 96, suffix: "%", label: "Of issues answered within two days" },
];

const REPO_TREE = [
  {
    name: "packages",
    children: [
      { name: "core", children: [{ name: "grid.ts" }, { name: "sorting.ts" }, { name: "selection.ts" }] },
      { name: "react", children: [{ name: "useGrid.ts" }, { name: "Grid.tsx" }] },
      { name: "vue", children: [{ name: "useGrid.ts" }, { name: "Grid.vue" }] },
    ],
  },
  { name: "docs", children: [{ name: "getting-started.md" }, { name: "keyboard.md" }, { name: "migration-2-to-3.md" }] },
  { name: "examples", children: [{ name: "invoices" }, { name: "stock-count" }, { name: "timetable" }] },
  { name: "package.json" },
  { name: "LICENCE" },
];

const SAMPLE_CODE = `import { createGrid } from "@tessellate/core";
import { reactAdapter } from "@tessellate/react";

const grid = createGrid({
  columns: [
    { field: "invoice", header: "Invoice", width: 120 },
    { field: "customer", header: "Customer", sortable: true },
    { field: "total", header: "Total", align: "right", format: "gbp" },
    { field: "due", header: "Due", format: "date" },
  ],
  rows: invoices,
  pageSize: 50,
});

// Renders 100,000 rows by drawing only the visible window.
export const InvoiceGrid = reactAdapter(grid);`;

const FEATURES = [
  {
    title: "A window, not a wall",
    body: "Tessellate draws only the rows on screen — about forty at a time — so a grid of 100,000 invoices scrolls at the same speed as a grid of fifty. Memory stays flat; the browser tab stays open.",
  },
  {
    title: "Keyboard support is the spec, not a stretch goal",
    body: "Arrow keys move cell by cell, Ctrl+End jumps to the last row, and every shortcut is listed in docs/keyboard.md and covered by tests. Screen-reader announcements ship in the core, not an add-on.",
  },
  {
    title: "Framework-thin adapters",
    body: "The core has no framework in it. The React and Vue adapters are each under 400 lines, and the Svelte adapter — written by a contributor in Gdańsk — follows the same contract.",
  },
  {
    title: "Sorting you can explain",
    body: "Sort order is stable, documented column by column, and never depends on the order rows arrived over the network. If a total looks wrong, the docs show the exact comparison that produced it.",
  },
];

const CHANGELOG = [
  {
    version: "3.2.0",
    date: "28 November 2026",
    title: "Row grouping",
    body: "Group rows by any column, with counts and subtotals per group. Grouping runs in the same worker as sorting, so the main thread never blocks on a large file.",
  },
  {
    version: "3.1.1",
    date: "9 November 2026",
    title: "Fix: focus loss after inline edit",
    body: "Editing a cell and pressing Tab could drop keyboard focus to the page body in Firefox. Fixed, with a regression test contributed by a user who reported it with a full reproduction.",
  },
  {
    version: "3.1.0",
    date: "17 October 2026",
    title: "Print stylesheet",
    body: "Grids now print as plain tables with headers repeated per page. It is the most requested feature in the project's history and took one contributor a single weekend.",
  },
  {
    version: "3.0.0",
    date: "2 September 2026",
    title: "Version 3: smaller, stricter",
    body: "The bundle drops from 61 kB to 34 kB gzipped. Two deprecated options were removed; the migration guide covers every change with before-and-after code.",
  },
];

export function MagicOpenSourceShowcasePage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <main>
        {/* Header */}
        <section className="mx-auto w-full max-w-7xl px-4 pt-28 pb-16 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="secondary" className="gap-1.5">
              <Scale className="h-3.5 w-3.5" /> MIT licence
            </Badge>
            <Badge variant="outline" className="font-mono tabular-nums">v3.2.0</Badge>
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Tessellate — a data grid that stays fast at 100,000 rows
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            A small, dependency-free grid library for the browser, written in TypeScript and kept
            deliberately boring: stable sorting, full keyboard support, and a public changelog
            that says what broke as plainly as what shipped.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <a href="#code">
                Read the quick start <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#changelog">Browse the changelog</a>
            </Button>
          </div>
          <dl className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
                <dd className="flex items-center gap-2 text-3xl font-semibold tracking-tight tabular-nums">
                  <span className="text-muted-foreground">{stat.icon}</span>
                  <span>
                    <NumberTicker value={stat.value} />
                    {stat.suffix}
                  </span>
                </dd>
                <dt className="mt-2 text-sm text-muted-foreground">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </section>

        {/* Repo + code */}
        <section id="code" className="border-y border-border bg-card">
          <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[320px_1fr]">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Inside the repository</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Three packages, a docs folder that is tested like code, and examples taken from
                real grids people run in production — invoices, stock counts and a school
                timetable.
              </p>
              <div className="mt-6 rounded-xl border border-border bg-background p-4">
                <FileTree tree={REPO_TREE} />
              </div>
              <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                <Heart className="mt-0.5 h-4 w-4 shrink-0" />
                Maintained by two people in their spare hours. Sponsorship pays for the test
                devices and the accessibility audit, nothing else.
              </p>
            </div>
            <CodePreviewCard
              title="invoices-grid.ts"
              language="typescript"
              code={SAMPLE_CODE}
            />
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Four promises, kept in the open</h2>
            <p className="mt-3 text-muted-foreground">
              Each promise below maps to tests in the repository. When one breaks, the changelog
              says so in the same release that fixes it.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <BorderBeam key={feature.title} size={120} duration={10}>
                <article className="p-6">
                  <h3 className="font-semibold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </article>
              </BorderBeam>
            ))}
          </div>
        </section>

        {/* Changelog */}
        <section id="changelog" className="border-t border-border bg-card">
          <div className="mx-auto w-full max-w-4xl px-4 py-24 sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight">Recent releases</h2>
            <p className="mt-3 text-muted-foreground">
              Releases land on the first Friday of the month. Security fixes ship as soon as they
              are ready, at any time.
            </p>
            <div className="mt-10 space-y-4">
              {CHANGELOG.map((entry) => (
                <article key={entry.version} className="rounded-xl border border-border bg-background p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge variant="secondary" className="font-mono tabular-nums">v{entry.version}</Badge>
                    <time className="text-sm text-muted-foreground">{entry.date}</time>
                  </div>
                  <h3 className="mt-3 font-semibold tracking-tight">{entry.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{entry.body}</p>
                </article>
              ))}
            </div>
            <Button variant="outline" className="mt-8" asChild>
              <a href="#changelog">
                All 74 releases since 2021 <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-medium text-foreground">Tessellate</span> — MIT licensed, free for
            commercial use, no telemetry in any build.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#code" className="transition-colors hover:text-foreground">Quick start</a>
            <a href="#changelog" className="transition-colors hover:text-foreground">Changelog</a>
            <a href="#" className="transition-colors hover:text-foreground">Contributing guide</a>
            <a href="#" className="transition-colors hover:text-foreground">Code of conduct</a>
          </nav>
          <p>© 2021–2026 The Tessellate contributors.</p>
        </div>
      </footer>
    </div>
  );
}

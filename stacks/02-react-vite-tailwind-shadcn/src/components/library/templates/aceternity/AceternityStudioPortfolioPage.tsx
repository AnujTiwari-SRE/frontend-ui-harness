import { ArrowRight, ArrowUpRight, Home, Images, Landmark, Mail, Ruler } from "lucide-react";
import { FocusCards } from "../../aceternity/FocusCards";
import { Timeline } from "../../aceternity/Timeline";
import { FloatingDock } from "../../aceternity/FloatingDock";
import { DotBackground } from "../../aceternity/GridAndDotBackgrounds";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../ui/card";

/*
 * AceternityStudioPortfolioPage — portfolio for Kova Studio, an architecture
 * and interiors practice in Ljubljana working on small public buildings and
 * house renovations across Slovenia and northern Croatia. Sections: dot-grid
 * hero, focus-card project gallery, studio timeline, contact CTA, dock nav.
 */

const PROJECTS = [
  { title: "Kamnik Library Reading Room", file: "kamnik-library.jpg", description: "The 1962 concrete frame kept, one timber roof added. Opened 2018; Plečnik Medal 2019." },
  { title: "House on the Sava Bend", file: "sava-house.jpg", description: "A flood-aware family house outside Krško, raised on a masonry plinth above the 2010 water line." },
  { title: "Trubar Street Bakery Interiors", file: "trubar-bakery.jpg", description: "Counter, shelving and seating prototyped at full size in the Šiška workshop before fitting." },
  { title: "Bled Rowing Club Boathouse", file: "bled-boathouse.jpg", description: "Boat store, changing rooms and a public viewing deck on the western shore of Lake Bled." },
  { title: "Maribor Student Housing, Block C", file: "maribor-housing.jpg", description: "Sixty rooms around a shared courtyard, built to a fixed public budget per bed." },
  { title: "Piran Salt Warehouse Gallery", file: "piran-gallery.jpg", description: "A working salt store converted to a gallery without sealing the walls that made it one." },
].map((project) => ({
  title: project.title,
  description: project.description,
  image: (
    <img
      src={`/images/kova/${project.file}`}
      alt={`${project.title} — photograph of the finished project`}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  ),
}));

const HISTORY = [
  {
    title: "2011 — Two desks in a shared office",
    content: (
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-foreground">
          Ana Kovač and Marko Žagar leave a large Ljubljana practice to take on the work it kept
          turning away: renovations under €150,000 and competitions for small municipalities. The
          first commission is a bus shelter in Domžale. It is still standing, and still on time.
        </p>
        <p className="text-sm text-muted-foreground">Staff: 2 · Completed projects: 1</p>
      </div>
    ),
  },
  {
    title: "2015 — The Kamnik library win",
    content: (
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-foreground">
          The studio wins the open competition for Kamnik's library reading room against
          forty-one entries, with a scheme that keeps the 1962 concrete frame and adds a single
          timber roof. The building opens in 2018 and takes the national Plečnik Medal the
          following year.
        </p>
        <p className="text-sm text-muted-foreground">Staff: 6 · Completed projects: 23</p>
      </div>
    ),
  },
  {
    title: "2019 — Interiors join the practice",
    content: (
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-foreground">
          After three projects where a finished building was let down by a fitted interior from
          another firm, the studio hires two interior architects and starts taking fit-out work
          directly. Retail and bakery interiors now make up a third of turnover.
        </p>
        <p className="text-sm text-muted-foreground">Staff: 9 · Completed projects: 47</p>
      </div>
    ),
  },
  {
    title: "2023 — A workshop of our own",
    content: (
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-foreground">
          The studio buys a former joinery in Šiška and converts the ground floor into a model and
          prototype workshop. Clients now walk around a full-size mock-up of their kitchen or
          reading room before signing off the drawings.
        </p>
        <p className="text-sm text-muted-foreground">Staff: 12 · Completed projects: 78</p>
      </div>
    ),
  },
  {
    title: "2026 — Ninety-one buildings and rooms",
    content: (
      <div className="space-y-3">
        <p className="leading-relaxed text-muted-foreground">
          Current work includes a boathouse for the Bled rowing club, housing for sixty students
          in Maribor, and a run of house renovations booked into next spring. The studio still
          caps itself at eight live projects, so every job has a partner's name on it.
        </p>
        <p className="text-sm text-muted-foreground">Staff: 13 · Completed projects: 91</p>
      </div>
    ),
  },
];

const DOCK_ITEMS = [
  { title: "Home", icon: <Home className="h-full w-full" />, href: "#top" },
  { title: "Projects", icon: <Images className="h-full w-full" />, href: "#projects" },
  { title: "History", icon: <Landmark className="h-full w-full" />, href: "#history" },
  { title: "Contact", icon: <Mail className="h-full w-full" />, href: "#contact" },
];

const SERVICES = [
  {
    title: "New buildings",
    body: "Public and private commissions up to about 3,000 m². We stay on site weekly from first dig to handover, and our fee includes that supervision.",
  },
  {
    title: "Renovations",
    body: "Houses and flats, including the permit drawings Slovenian municipalities actually ask for. Most renovations run €900–€1,400 per square metre, all-in.",
  },
  {
    title: "Interiors",
    body: "Shops, bakeries, clinics and workplaces. We prototype the counter, the shelf or the desk at full size in our Šiška workshop before anything is ordered.",
  },
];

export function AceternityStudioPortfolioPage() {
  return (
    <div id="top" className="min-h-svh bg-background text-foreground">
      <main>
        {/* Hero */}
        <DotBackground>
          <div className="mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6">
            <Badge variant="secondary" className="mb-5">
              Kova Studio — Ljubljana, est. 2011
            </Badge>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Small buildings, built carefully and kept for decades
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
              We are thirteen architects and interior designers working on libraries, boathouses,
              bakeries and houses. Eight live projects at a time, never more — so the partner who
              wins your job is the partner who visits your site.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <a href="#projects">
                  Browse the work <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#contact">
                  <Ruler className="mr-2 h-4 w-4" /> Book a first consultation
                </a>
              </Button>
            </div>
            <dl className="mt-14 grid max-w-2xl grid-cols-3 gap-6">
              {[
                { value: "91", label: "Projects completed since 2011" },
                { value: "8", label: "Live projects at any one time, by policy" },
                { value: "3", label: "National awards, including the 2019 Plečnik Medal" },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="text-3xl font-semibold tracking-tight tabular-nums">{stat.value}</dd>
                  <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </DotBackground>

        {/* Projects */}
        <section id="projects" className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight">Selected projects</h2>
              <p className="mt-3 text-muted-foreground">
                Six of the ninety-one. Hover to bring a project forward; the full archive,
                including the ones we would design differently today, is available on request.
              </p>
            </div>
            <Button variant="outline" asChild>
              <a href="#contact">
                Ask for the full archive <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
          <FocusCards cards={PROJECTS} />
        </section>

        {/* Services strip */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-16 sm:px-6 md:grid-cols-3">
            {SERVICES.map((service) => (
              <article key={service.title} className="rounded-xl border border-border bg-background p-6">
                <h3 className="font-semibold tracking-tight">{service.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* History */}
        <section id="history" className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-6 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Fifteen years, five chapters</h2>
            <p className="mt-3 text-muted-foreground">
              From a bus shelter in Domžale to a boathouse on Lake Bled — how the practice grew,
              and the two decisions that shaped it.
            </p>
          </div>
          <Timeline entries={HISTORY} />
        </section>

        {/* Contact CTA */}
        <section id="contact" className="mx-auto w-full max-w-5xl px-4 pb-32 sm:px-6">
          <Card className="overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-2xl tracking-tight">Start with a ninety-minute consultation</CardTitle>
              <CardDescription className="text-base">
                Bring your plot documents, your existing drawings, or just photographs of the room
                that does not work. The consultation costs €120, credited against any later fee,
                and you leave with written notes either way.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3 pt-4">
              <Button size="lg" asChild>
                <a href="mailto:studio@kova.example">
                  <Mail className="mr-2 h-4 w-4" /> studio@kova.example
                </a>
              </Button>
              <p className="text-sm text-muted-foreground">
                Celovška cesta 84, 1000 Ljubljana · Consultations on Tuesdays and Thursdays
              </p>
            </CardContent>
          </Card>
        </section>
      </main>

      <FloatingDock items={DOCK_ITEMS} />
    </div>
  );
}

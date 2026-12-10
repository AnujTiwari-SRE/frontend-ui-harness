import { ArrowRight, ArrowUpRight, Compass, PenTool, Code2, BarChart3, MessagesSquare, Camera } from "lucide-react";
import { FloatingNavbar } from "../../aceternity/FloatingNavbar";
import { HeroParallax } from "../../aceternity/HeroParallax";
import { BentoGrid, BentoGridItem } from "../../aceternity/BentoGrid";
import { StickyScrollReveal } from "../../aceternity/StickyScrollReveal";
import { CompareSlider } from "../../aceternity/CompareSlider";
import { PricingTierMatrix } from "../../bolt/PricingTierMatrix";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../ui/accordion";

/*
 * AceternityAgencyLandingPage — full-page composition for Fernwick Studio,
 * a six-person design studio in Bristol that rebuilds marketing sites and
 * product interfaces for regional manufacturers and professional firms.
 * Sections: floating nav, parallax work showcase, services bento, sticky
 * workflow, before/after compare, pricing matrix, FAQ, footer.
 */

const NAV_ITEMS = [
  { name: "Work", link: "#work" },
  { name: "Services", link: "#services" },
  { name: "Process", link: "#process" },
  { name: "Pricing", link: "#pricing" },
  { name: "FAQ", link: "#faq" },
];

const SHOWCASE = [
  "Hartley Pumps — configurator",
  "Wexford Legal — client portal",
  "Bramble Foods — wholesale ordering",
  "Tern Marine — parts catalogue",
  "Aldercroft — annual report site",
  "Moss & Grey — booking flow",
  "Kiln House — ceramics storefront",
  "Fernhurst Estates — listings search",
  "Copperline Rail — timetable app",
  "Sable Print — quote builder",
  "Northgate Clinics — referral forms",
  "Pemberton Joinery — project gallery",
  "Lowther Textiles — trade portal",
  "Granary Inns — group bookings",
  "Vale Surveyors — report delivery",
].map((title, i) => ({
  title,
  thumbnail: (
    <img
      src={`/images/fernwick/showcase-${i + 1}.jpg`}
      alt={`${title} — screenshot of the finished site`}
      className="h-full w-full object-cover"
      loading="lazy"
    />
  ),
}));

const PRICING_TIERS = [
  {
    name: "Rebuild",
    monthly: 14500,
    annual: 14500,
    blurb: "A one-off marketing-site rebuild over six weeks, fixed quote.",
    features: [
      "Week 1 floor walk and page map",
      "Design in the browser with your real content",
      "Content migration and redirect checks",
      "Recorded team training session",
      "90-day results report",
    ],
  },
  {
    name: "Rebuild + Portal",
    monthly: 26000,
    annual: 26000,
    blurb: "The rebuild plus one customer-facing tool: portal, configurator or ordering flow.",
    features: [
      "Everything in Rebuild",
      "One portal or configurator, designed and built",
      "Integration with your stock or practice system",
      "Two review rounds with your operations team",
      "90-day results report, portal usage included",
    ],
    flagship: true,
  },
  {
    name: "Studio Retainer",
    monthly: 950,
    annual: 10260,
    blurb: "A half-day a month of design and build time after launch, rolling monthly.",
    features: [
      "Half a day a month, bookable in advance",
      "New pages, campaigns and fixes",
      "Quarterly measurement summary",
      "Priority response within one working day",
      "Cancel with one month's notice",
    ],
  },
];

const SERVICES = [
  {
    title: "Site rebuilds",
    description:
      "We replace brochure sites that nobody updates with a structure your team can edit in an afternoon. Hartley Pumps cut page-editing time from two days to twenty minutes.",
    icon: <PenTool className="h-4 w-4 text-muted-foreground" />,
    className: "md:col-span-2",
  },
  {
    title: "Product interfaces",
    description:
      "Configurators, portals and ordering flows, designed against the real constraints of your stock system and your fulfilment desk.",
    icon: <Code2 className="h-4 w-4 text-muted-foreground" />,
    className: "md:col-span-1",
  },
  {
    title: "Brand and print",
    description:
      "Identity refreshes that stay inside what your printers, signwriters and van liveries can actually reproduce.",
    icon: <Camera className="h-4 w-4 text-muted-foreground" />,
    className: "md:col-span-1",
  },
  {
    title: "Measurement",
    description:
      "Every launch ships with a one-page report: enquiries, quote requests and calls, compared against the ninety days before. No dashboards you will never open.",
    icon: <BarChart3 className="h-4 w-4 text-muted-foreground" />,
    className: "md:col-span-2",
  },
];

const WORKFLOW = [
  {
    title: "Week 1 — Walk the floor",
    description:
      "We spend two days with the people who answer your phones and pack your boxes. Most briefs change here: the page customers need is rarely the page the brochure describes.",
    content: (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted p-6">
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          Notes from 14 staff interviews and 3 site visits, turned into a page map before any design work starts.
        </p>
      </div>
    ),
  },
  {
    title: "Weeks 2–3 — Prototype in the browser",
    description:
      "You review working pages with your real products, prices and photography — not grey boxes. Feedback lands on the page it refers to, so nothing gets lost in email threads.",
    content: (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted p-6">
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          Two review rounds are included. The average client signs off the homepage in the first one.
        </p>
      </div>
    ),
  },
  {
    title: "Weeks 4–5 — Build and migrate",
    description:
      "We rebuild the site, move every existing page to its new address, and redirect the old ones. Your search rankings and printed links keep working on launch day.",
    content: (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted p-6">
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          212 redirects checked by hand on the last three launches. Zero broken links reported after go-live.
        </p>
      </div>
    ),
  },
  {
    title: "Week 6 — Hand over, then stay on call",
    description:
      "A recorded training session for your team, a printed editing guide, and thirty days of fixes included. After that, most clients keep a half-day a month with us.",
    content: (
      <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted p-6">
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          9 of our last 11 clients still work with us monthly. The other two run their sites entirely in-house, as planned.
        </p>
      </div>
    ),
  },
];

const FAQS = [
  {
    q: "How much does a typical rebuild cost?",
    a: "Most marketing-site rebuilds land between £14,000 and £28,000 depending on page count and photography. Portals and configurators are quoted separately after the Week 1 floor walk, when we know what your stock system can expose. The pricing matrix below shows the three engagement shapes we offer; every quote is fixed before work starts.",
  },
  {
    q: "Do you work with our existing developer?",
    a: "Yes. On about a third of projects we design and hand over production-ready front-end code to an in-house or incumbent developer. We agree the handover format — components, tokens and page templates — in writing before the design phase begins.",
  },
  {
    q: "Who writes the copy?",
    a: "We do, from interviews with your staff and customers, and you approve every page before build. If you already have a writer, we work from their drafts and flag anything that reads well but says nothing a buyer can act on.",
  },
  {
    q: "What happens to our current site during the project?",
    a: "It stays live and untouched. The new site is built on a staging address, content is migrated across, and the switch happens on an agreed weekday morning with redirects checked the same day.",
  },
  {
    q: "Can you start this quarter?",
    a: "We run two projects at a time and book roughly six weeks ahead. A short call will tell you the earliest realistic start date — we would rather give you a firm date in two months than a vague promise for next week.",
  },
];

export function AceternityAgencyLandingPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <FloatingNavbar navItems={NAV_ITEMS} />

      <main>
        {/* Showcase */}
        <section id="work" className="mx-auto w-full max-w-7xl px-4 pt-28 sm:px-6">
          <div className="max-w-2xl">
            <Badge variant="secondary" className="mb-4">
              Fernwick Studio — Bristol
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Websites for firms whose customers still pick up the phone
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              We rebuild sites and product interfaces for manufacturers, trades and professional
              firms across the South West. Fixed quotes, six-week projects, and a report ninety
              days later showing what changed.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild>
                <a href="#pricing">
                  See engagement options <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#process">
                  <Compass className="mr-2 h-4 w-4" /> How a project runs
                </a>
              </Button>
            </div>
          </div>
        </section>

        <HeroParallax products={SHOWCASE} />

        {/* Services */}
        <section id="services" className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">What we take on</h2>
            <p className="mt-3 text-muted-foreground">
              Four kinds of work, sized for teams of ten to two hundred. If your project does not
              fit one of these shapes, we will say so on the first call and point you at someone
              better placed.
            </p>
          </div>
          <BentoGrid className="md:grid-cols-3">
            {SERVICES.map((service) => (
              <BentoGridItem
                key={service.title}
                title={service.title}
                description={service.description}
                icon={service.icon}
                className={service.className}
              />
            ))}
          </BentoGrid>
        </section>

        {/* Workflow */}
        <section id="process" className="border-y border-border bg-card">
          <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
            <div className="mb-6 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">Six weeks, four stages</h2>
              <p className="mt-3 text-muted-foreground">
                The same shape every time, because it works: understand the work first, design
                second, build third, and hand over properly at the end.
              </p>
            </div>
            <StickyScrollReveal items={WORKFLOW} />
          </div>
        </section>

        {/* Before / after */}
        <section className="mx-auto w-full max-w-5xl px-4 py-24 sm:px-6">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Hartley Pumps, before and after</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Drag the handle. Left: the 2016 homepage, eleven menu items and a PDF price list.
              Right: the rebuild — three tasks on the first screen and prices on the page.
            </p>
          </div>
          <CompareSlider
            before={
              <img
                src="/images/fernwick/hartley-before.jpg"
                alt="Hartley Pumps homepage before the rebuild"
                className="aspect-[16/10] w-full object-cover"
              />
            }
            after={
              <img
                src="/images/fernwick/hartley-after.jpg"
                alt="Hartley Pumps homepage after the rebuild"
                className="aspect-[16/10] w-full object-cover"
              />
            }
            className="w-full"
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { stat: "+38%", label: "Quote requests in the first quarter after launch" },
              { stat: "20 min", label: "To publish a price change, down from two days" },
              { stat: "0", label: "Broken links from the old site after redirect checks" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-card p-5">
                <p className="text-2xl font-semibold tracking-tight">{item.stat}</p>
                <p className="mt-1 text-sm text-muted-foreground">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-y border-border bg-card">
          <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
            <div className="mb-10 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">Three ways to work with us</h2>
              <p className="mt-3 text-muted-foreground">
                Every engagement starts with the Week 1 floor walk. Prices are fixed quotes, not
                day-rate estimates, and include the ninety-day results report.
              </p>
            </div>
            <PricingTierMatrix tiers={PRICING_TIERS} defaultCurrency="GBP" />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl px-4 py-24 sm:px-6">
          <h2 className="mb-8 text-3xl font-semibold tracking-tight">Questions clients ask first</h2>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((faq, i) => (
              <AccordionItem key={faq.q} value={`faq-${i}`}>
                <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-10 flex items-start gap-3 rounded-xl border border-border bg-card p-5">
            <MessagesSquare className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Something else on your mind? Write to{" "}
              <span className="font-medium text-foreground">studio@fernwick.example</span> — a
              person replies within one working day, usually the same afternoon.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="font-semibold tracking-tight">Fernwick Studio</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Unit 4, Paintworks, Bristol BS4 3EH. Registered in England No. 09284716. VAT GB 284
              1190 44.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-12 gap-y-2 text-sm">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.name}
                href={item.link}
                className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.name} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ))}
          </nav>
          <p className="text-sm text-muted-foreground">© 2026 Fernwick Studio Ltd.</p>
        </div>
      </footer>
    </div>
  );
}

#!/usr/bin/env node
// build-catalogue.mjs — deterministic catalogue of core/components-library.
//
// Scans every file under core/components-library/** and writes:
//   core/components-library/catalogue.json  (machine index, kit 20.0.0)
//   core/components-library/catalogue.md    (human index + query help)
// Excluded from the index (listed in catalogue.json "exclusions"):
//   catalogue.json, catalogue.md, adapters/ADAPTERS.md, */index.ts|tsx
// Assertions (exit 1 on failure): every non-excluded library file is
// indexed exactly once; every component has a family from the 26;
// every family has >=1 React (.tsx) entry and >=1 vanilla (.html) entry.
// No timestamps: same tree in, byte-identical catalogue out.
//
// Usage: node scripts/build-catalogue.mjs [--check]
//   --check  verify assertions + that catalogue.json on disk is current,
//            without writing anything.

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, dirname, resolve, relative, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const KIT = resolve(SCRIPT_DIR, '..')
const LIB = join(KIT, 'core', 'components-library')
const checkOnly = process.argv.includes('--check')

const FAMILIES = [
  'hero', 'nav', 'marquee', 'stats', 'features', 'bento', 'services',
  'menu', 'product', 'gallery', 'before-after', 'testimonials', 'logos',
  'pricing', 'booking', 'faq', 'cta', 'footer', 'sticky', 'announcement',
  'map-hours', 'team', 'timeline', 'comparison', 'offer',
  'animation-transition',
]

// Gap-fill sections written for v20 (route "original"); the restored v19
// sections are distilled archetypes. Keep this list in sync when adding.
const GAP_SECTIONS = new Set([
  'ServicesGrid', 'ServicesList', 'MenuSection', 'ProductGrid',
  'ProductCard', 'GalleryGrid', 'BeforeAfterSlider', 'BookingPanel',
  'StickyCtaBar', 'AnnouncementBar', 'MapHoursPanel', 'OfferBanner',
  'ComparisonTable', 'TimelineSection',
])

// Explicit family overrides (path relative to the library) — wins over
// every keyword rule below.
const OVERRIDES = {
  'sections/MenuSection.tsx': 'menu',
  'sections/StickyCtaBar.tsx': 'sticky',
  'sections/AnnouncementBar.tsx': 'announcement',
  'sections/MapHoursPanel.tsx': 'map-hours',
  'sections/OfferBanner.tsx': 'offer',
  'sections/BeforeAfterSlider.tsx': 'before-after',
  'sections/NewsletterSection.tsx': 'cta',
  'twentyfirst/AnnouncementBar.tsx': 'announcement',
  'twentyfirst/AlertBannerVariants.tsx': 'announcement',
  'twentyfirst/StickyTopNav.tsx': 'nav',
  'twentyfirst/MiniCalendarWidget.tsx': 'booking',
  'twentyfirst/BlogCardGrid.tsx': 'gallery',
  'twentyfirst/CartSummaryPanel.tsx': 'product',
  'twentyfirst/CheckoutStepsPanel.tsx': 'product',
  'twentyfirst/ProductTourSteps.tsx': 'features',
  'twentyfirst/ValuePropBar.tsx': 'features',
  'twentyfirst/ContactFormSection.tsx': 'cta',
  'twentyfirst/SignInCard.tsx': 'cta',
  'twentyfirst/SignUpCard.tsx': 'cta',
  'aceternity/CompareSlider.tsx': 'before-after',
  'aceternity/Timeline.tsx': 'timeline',
  'aceternity/TracingBeam.tsx': 'animation-transition',
  'aceternity/InfiniteMovingCards.tsx': 'testimonials',
  'magicui/AvatarCircles.tsx': 'logos',
  'magicui/TweetCard.tsx': 'testimonials',
  'magicui/IconCloud.tsx': 'logos',
  'bolt/SmoothMarqueeStrip.tsx': 'marquee',
  'bolt/SplitWorkbenchShell.tsx': 'features',
  'v0/CommandPalette.tsx': 'nav',
  'shadcn/date-picker.tsx': 'booking',
  'skiper/StickyTimelineCalendar.tsx': 'timeline',
  'skiper/StickyCardStack.tsx': 'animation-transition',
  'skiper/CommandSearchPalette.tsx': 'nav',
  'skiper/ExpandableProductNav.tsx': 'nav',
  'skiper/TournamentBracket.tsx': 'features',
  'vengeance/LogoSlider.tsx': 'logos',
  'vengeance/StackedLogos.tsx': 'logos',
  'vengeance/MagneticSpotlightMarquee.tsx': 'marquee',
  'vengeance/AnimatedFooter.tsx': 'footer',
  'vengeance/BooksShowcase.tsx': 'gallery',
  'vanilla/floating-dock.html': 'nav',
  'vanilla/code-preview-card.html': 'features',
  'vanilla/command-palette-list.html': 'nav',
  'vanilla/magic-card-spotlight.html': 'bento',
  // v20.2.0 vanilla ports (Workstream B) — explicit family per port.
  'vanilla/hero-spotlight.html': 'hero',
  'vanilla/marquee-logo-rail.html': 'marquee',
  'vanilla/pricing-toggle.html': 'pricing',
  'vanilla/faq-two-column.html': 'faq',
  'vanilla/cta-banner.html': 'cta',
  'vanilla/footer-giant-wordmark.html': 'footer',
  'vanilla/testimonials-wall.html': 'testimonials',
  'vanilla/gallery-masonry.html': 'gallery',
  'vanilla/comparison-table.html': 'comparison',
  'vanilla/bento-expandable.html': 'bento',
  'skiper/FeatureShowcaseBlock.tsx': 'features',
  'twentyfirst/FeatureTabsShowcase.tsx': 'features',
  'templates/aceternity/AceternityProductLaunchPage.tsx': 'hero',
  'skiper/ProgressCarousel.tsx': 'gallery',
  'skiper/ScrollProgressBar.tsx': 'animation-transition',
  'v0/ExecutionTraceAccordion.tsx': 'features',
  'adapters/AnnouncementBar.vue': 'announcement',
  'adapters/AnnouncementBar.svelte': 'announcement',
  'adapters/AnnouncementBar.astro': 'announcement',
  'adapters/StatsBand.vue': 'stats',
  'adapters/StatsBand.svelte': 'stats',
  'adapters/StatsBand.astro': 'stats',
  'adapters/FaqAccordionSection.vue': 'faq',
  'adapters/FaqAccordionSection.svelte': 'faq',
  'adapters/FaqAccordionSection.astro': 'faq',
  'adapters/LegalGridFooter.vue': 'footer',
  'adapters/LegalGridFooter.svelte': 'footer',
  'adapters/LegalGridFooter.astro': 'footer',
}

// Lineage for vanilla ports of React-suite patterns (v20.2.0, Workstream B).
// Mapped files only gain lineage/derived_from fields in the catalogue
// (backward compatible: unmapped entries are unchanged). derived_from is
// the source library slug; derived_from_component names the React pattern
// component the port follows. Route/licence/attribution are overridden to
// the source library's terms so a port never claims plain "original".
const VANILLA_LINEAGE = {
  'vanilla/hero-spotlight.html': { lineage: 'vengeance', derived_from: 'vengeance', derived_from_component: 'vengeance/AuroraHero.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla port of the Vengeance UI AuroraHero pattern (Ashutoshx11/VengeanceUI), MIT, copyright 2025-2026 Ashutoshx7; original vanilla code, re-tokenised.' },
  'vanilla/marquee-logo-rail.html': { lineage: 'vengeance', derived_from: 'vengeance', derived_from_component: 'vengeance/LogoSlider.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla port of the Vengeance UI LogoSlider pattern (Ashutoshx11/VengeanceUI), MIT, copyright 2025-2026 Ashutoshx7; original vanilla code, re-tokenised.' },
  'vanilla/footer-giant-wordmark.html': { lineage: 'vengeance', derived_from: 'vengeance', derived_from_component: 'vengeance/AnimatedFooter.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla port of the Vengeance UI AnimatedFooter pattern (Ashutoshx11/VengeanceUI), MIT, copyright 2025-2026 Ashutoshx7; original vanilla code, re-tokenised.' },
  'vanilla/bento-expandable.html': { lineage: 'vengeance', derived_from: 'vengeance', derived_from_component: 'vengeance/ExpandableBentoGrid.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla port of the Vengeance UI ExpandableBentoGrid pattern (Ashutoshx11/VengeanceUI), MIT, copyright 2025-2026 Ashutoshx7; original vanilla code, re-tokenised.' },
  'vanilla/pricing-toggle.html': { lineage: 'twentyfirst', derived_from: 'twentyfirst', derived_from_component: 'twentyfirst/PricingToggleCards.tsx', route: 'clean-room', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Vanilla port of the kit clean-room PricingToggleCards pattern (21st.dev category); original vanilla code.' },
  'vanilla/faq-two-column.html': { lineage: 'twentyfirst', derived_from: 'twentyfirst', derived_from_component: 'twentyfirst/FaqTwoColumn.tsx', route: 'clean-room', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Vanilla port of the kit clean-room FaqTwoColumn pattern (21st.dev category); original vanilla code.' },
  'vanilla/cta-banner.html': { lineage: 'twentyfirst', derived_from: 'twentyfirst', derived_from_component: 'twentyfirst/CtaBannerPanel.tsx', route: 'clean-room', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Vanilla port of the kit clean-room CtaBannerPanel pattern (21st.dev category); original vanilla code.' },
  'vanilla/testimonials-wall.html': { lineage: 'twentyfirst', derived_from: 'twentyfirst', derived_from_component: 'twentyfirst/TestimonialMasonryWall.tsx', route: 'clean-room', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Vanilla port of the kit clean-room TestimonialMasonryWall pattern (21st.dev category); original vanilla code.' },
  'vanilla/comparison-table.html': { lineage: 'twentyfirst', derived_from: 'twentyfirst', derived_from_component: 'twentyfirst/ComparisonTableSection.tsx', route: 'clean-room', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Vanilla port of the kit clean-room ComparisonTableSection pattern (21st.dev category); original vanilla code.' },
  'vanilla/gallery-masonry.html': { lineage: 'skiper', derived_from: 'skiper', derived_from_component: 'skiper/ParallaxColumnsGallery.tsx', route: 'clean-room', licence: 'Clean-room original — upstream terms restrict redistribution; no upstream code, text or assets', attribution: 'Vanilla port of the kit clean-room ParallaxColumnsGallery pattern (Skiper UI public docs, names/descriptions only); original vanilla code.' },
}

// Ordered keyword rules on the lower-cased file basename (no extension).
// First match wins; order is load-bearing (nav before menu, pricing
// before comparison, announcement before cta, ...).
const RULES = [
  [/announcement|alertbanner/, 'announcement'],
  [/stickycta/, 'sticky'],
  [/beforeafter|compareslider/, 'before-after'],
  [/maphours/, 'map-hours'],
  [/offer/, 'offer'],
  [/navbar|megamenu|navmenu|topnav|appnav|sidebar|dock|commandpalette|commandsearch|breadcrumb|fullscreenmenu|gooeymenu|iconmenu|awwwardsnav|spotlightnav|notchnav/, 'nav'],
  [/pricing/, 'pricing'],
  [/comparison/, 'comparison'],
  [/testimonial|tweet|voice/, 'testimonials'],
  [/logo/, 'logos'],
  [/faq|accordion|disclosure/, 'faq'],
  [/footer/, 'footer'],
  [/newsletter/, 'footer'],
  [/hero|landingpage|showcasepage|mobileapppage/, 'hero'],
  [/marquee/, 'marquee'],
  [/stats|kpi|numberticker|statscounter|animatednumber|usagemeter|chartcard|progress/, 'stats'],
  [/team|member/, 'team'],
  [/timeline/, 'timeline'],
  [/booking|calendar|datepicker|date-picker/, 'booking'],
  [/services/, 'services'],
  [/menu/, 'menu'],
  [/product|cart|checkout/, 'product'],
  [/gallery|carousel|image|masonry|showcase|focuscards|layoutgrid|applecards|collage|scatter|books/, 'gallery'],
  [/bento/, 'bento'],
  [/cta|bannerpanel/, 'cta'],
  [/feature|alternating|checklist|valueprop/, 'features'],
]

// Folder defaults when no keyword matches. Effects/text/background
// suites default to animation-transition; app-pattern suites to features.
const FOLDER_DEFAULT = {
  aceternity: 'animation-transition',
  magicui: 'animation-transition',
  vengeance: 'animation-transition',
  skiper: 'animation-transition',
  twentyfirst: 'features',
  shadcn: 'features',
  bolt: 'features',
  v0: 'features',
  sections: 'features',
  templates: 'hero',
  vanilla: 'animation-transition',
  adapters: 'features',
}

const SOURCE_INFO = {
  aceternity: { source: 'aceternity', licence: 'MIT (upstream) — pattern re-implementation; see THIRD-PARTY-NOTICES.md', attribution: 'Pattern after Aceternity UI (MIT); original code, re-tokenised.', route: 'remix' },
  magicui: { source: 'magicui', licence: 'MIT (upstream) — pattern re-implementation; see THIRD-PARTY-NOTICES.md', attribution: 'Pattern after Magic UI (MIT); original code, re-tokenised.', route: 'remix' },
  vengeance: { source: 'vengeance', licence: 'MIT', attribution: 'Adapted from Vengeance UI (Ashutoshx11/VengeanceUI), MIT, copyright 2025-2026 Ashutoshx7; re-tokenised.', route: 'adapted' },
  skiper: { source: 'skiper', licence: 'Clean-room original — upstream terms restrict redistribution; no upstream code, text or assets', attribution: 'Clean-room pattern catalogued from Skiper UI public docs (names/descriptions only).', route: 'clean-room' },
  twentyfirst: { source: 'twentyfirst', licence: 'Clean-room original — per-author upstream terms; no upstream code, prompts, text or assets', attribution: 'Clean-room canonical pattern from 21st.dev public categories (2026-12-14 snapshot).', route: 'clean-room' },
  shadcn: { source: 'shadcn', licence: 'MIT', attribution: 'shadcn/ui pattern (MIT), re-tokenised; Radix primitives MIT where used.', route: 'adapted' },
  bolt: { source: 'bolt', licence: 'Apache-2.0 (kit) — original pattern work', attribution: 'Original pattern component written for this kit.', route: 'original' },
  v0: { source: 'v0', licence: 'Apache-2.0 (kit) — original pattern work', attribution: 'Original pattern component written for this kit.', route: 'original' },
  sections: { source: 'sections', licence: 'Apache-2.0 (kit)', attribution: 'Original section; archetypes distilled in own words from public galleries (footer.design, landdding.com, recent.design).', route: 'distilled-archetype' },
  templates: { source: 'templates', licence: 'MIT (upstream pattern) — see THIRD-PARTY-NOTICES.md', attribution: 'Page template composed from kit pattern suites; original code.', route: 'remix' },
  vanilla: { source: 'vanilla', licence: 'Apache-2.0 (kit) — original', attribution: 'Original vanilla HTML/CSS twin written for this kit.', route: 'original' },
  adapters: { source: 'adapters', licence: 'Apache-2.0 (kit) — original', attribution: 'Original framework conversion of the kit React section; see adapters/ADAPTERS.md.', route: 'original' },
}

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...walk(p))
    else out.push(p)
  }
  return out
}

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase()

function familyFor(rel, folder, base) {
  if (OVERRIDES[rel]) return OVERRIDES[rel]
  if (folder === 'vanilla' && FAMILIES.includes(base)) return base
  const lower = base.toLowerCase()
  for (const [re, fam] of RULES) if (re.test(lower)) return fam
  return FOLDER_DEFAULT[folder] ?? 'features'
}

function variantsAndStates(text) {
  const variants = new Set()
  const unionRe = /(?:variant|tone|size|align|layout|orientation)\??:\s*((?:"[a-z0-9-]+"(?:\s*\|\s*)?)+)/gi
  let m
  while ((m = unionRe.exec(text))) for (const v of m[1].matchAll(/"([a-z0-9-]+)"/g)) variants.add(v[1])
  const states = []
  if (/hover:/.test(text)) states.push('hover')
  if (/focus-visible:/.test(text) || /:focus-visible/.test(text)) states.push('focus-visible')
  if (/\bdisabled\b/.test(text)) states.push('disabled')
  if (/aria-pressed/.test(text)) states.push('selected')
  if (/aria-expanded/.test(text)) states.push('expanded')
  if (/data-assumed/.test(text)) states.push('assumed-content')
  if (/motion-reduce:|prefers-reduced-motion/.test(text)) states.push('reduced-motion')
  if (/length === 0|length===0|\.length \?|No .* yet|will appear|will be listed/.test(text)) states.push('empty')
  return { variants: [...variants].sort(), states }
}

const allFiles = walk(LIB).map((p) => relative(LIB, p).split('\\').join('/')).sort()
const isExcluded = (rel) =>
  rel === 'catalogue.json' || rel === 'catalogue.md' ||
  rel === 'adapters/ADAPTERS.md' || /(^|\/)index\.(ts|tsx)$/.test(rel)
// Fixed exclusion list (not derived from what exists yet) so the first
// run and every later run produce byte-identical output.
const exclusions = [
  'adapters/ADAPTERS.md',
  'catalogue.json',
  'catalogue.md',
  ...allFiles.filter((rel) => /(^|\/)index\.(ts|tsx)$/.test(rel)),
].sort()
const indexed = allFiles.filter((rel) => !isExcluded(rel))

// Adapter + vanilla twin lookup for honest per-component framework flags.
// vanilla:true only where a twin exists for that component: the vanilla
// file itself, a same-name family twin for gap sections, or the five
// pre-existing named twins.
const VANILLA_TWINS = {
  'magicui/Marquee.tsx': 'vanilla/marquee.html',
  'aceternity/FloatingDock.tsx': 'vanilla/floating-dock.html',
  'v0/CodePreviewCard.tsx': 'vanilla/code-preview-card.html',
  'v0/CommandPalette.tsx': 'vanilla/command-palette-list.html',
  'magicui/MagicCard.tsx': 'vanilla/magic-card-spotlight.html',
  'sections/ServicesGrid.tsx': 'vanilla/services.html',
  'sections/ServicesList.tsx': 'vanilla/services.html',
  'sections/MenuSection.tsx': 'vanilla/menu.html',
  'sections/ProductGrid.tsx': 'vanilla/product.html',
  'sections/ProductCard.tsx': 'vanilla/product.html',
  'sections/GalleryGrid.tsx': 'vanilla/gallery.html',
  'sections/BeforeAfterSlider.tsx': 'vanilla/before-after.html',
  'sections/BookingPanel.tsx': 'vanilla/booking.html',
  'sections/StickyCtaBar.tsx': 'vanilla/sticky.html',
  'sections/AnnouncementBar.tsx': 'vanilla/announcement.html',
  'sections/MapHoursPanel.tsx': 'vanilla/map-hours.html',
  'sections/OfferBanner.tsx': 'vanilla/offer.html',
  'sections/ComparisonTable.tsx': 'vanilla/comparison.html',
  'sections/TimelineSection.tsx': 'vanilla/timeline.html',
  'sections/StatsBand.tsx': 'vanilla/stats.html',
  'sections/FaqAccordionSection.tsx': 'vanilla/faq.html',
  'sections/LegalGridFooter.tsx': 'vanilla/footer.html',
  'sections/HeroCenteredStatement.tsx': 'vanilla/hero.html',
  'sections/TeamGridSection.tsx': 'vanilla/team.html',
  'sections/TestimonialWall.tsx': 'vanilla/testimonials.html',
  'sections/LogoWallSection.tsx': 'vanilla/logos.html',
  'sections/PricingToggleSection.tsx': 'vanilla/pricing.html',
  'sections/CtaBand.tsx': 'vanilla/cta.html',
  'sections/FeatureAlternatingRows.tsx': 'vanilla/features.html',
  'vengeance/AuroraHero.tsx': 'vanilla/hero-spotlight.html',
  'vengeance/LogoSlider.tsx': 'vanilla/marquee-logo-rail.html',
  'vengeance/AnimatedFooter.tsx': 'vanilla/footer-giant-wordmark.html',
  'vengeance/ExpandableBentoGrid.tsx': 'vanilla/bento-expandable.html',
  'twentyfirst/PricingToggleCards.tsx': 'vanilla/pricing-toggle.html',
  'twentyfirst/FaqTwoColumn.tsx': 'vanilla/faq-two-column.html',
  'twentyfirst/CtaBannerPanel.tsx': 'vanilla/cta-banner.html',
  'twentyfirst/TestimonialMasonryWall.tsx': 'vanilla/testimonials-wall.html',
  'twentyfirst/ComparisonTableSection.tsx': 'vanilla/comparison-table.html',
  'skiper/ParallaxColumnsGallery.tsx': 'vanilla/gallery-masonry.html',
}
const adapterBases = new Set(indexed.filter((r) => r.startsWith('adapters/')).map((r) => basename(r, extname(r))))

const components = indexed.map((rel) => {
  const parts = rel.split('/')
  const folder = parts[0]
  const ext = extname(rel)
  const base = basename(rel, ext)
  const info = { ...SOURCE_INFO[folder] }
  if (folder === 'sections' && GAP_SECTIONS.has(base)) {
    info.route = 'original'
    info.attribution = 'Original gap-fill section written for this kit (v20).'
  }
  if (folder === 'templates') info.source = `templates/${parts[1]}`
  const lineage = VANILLA_LINEAGE[rel]
  if (lineage) {
    info.route = lineage.route
    info.licence = lineage.licence
    info.attribution = lineage.attribution
  }
  const text = readFileSync(join(LIB, rel), 'utf8')
  const { variants, states } = variantsAndStates(text)
  const isReact = ext === '.tsx' || ext === '.ts'
  const hasAdapters = folder === 'sections' && adapterBases.has(base)
  return {
    id: `${folder}-${kebab(base)}${folder === 'adapters' || folder === 'vanilla' ? '-' + ext.slice(1) : ''}`,
    version: '1.0.0',
    family: familyFor(rel, folder, base),
    source: info.source,
    licence: info.licence,
    attribution: info.attribution,
    route: info.route,
    ...(lineage
      ? {
          lineage: lineage.lineage,
          derived_from: lineage.derived_from,
          derived_from_component: lineage.derived_from_component,
        }
      : {}),
    path: `core/components-library/${rel}`,
    frameworks: {
      react: isReact,
      next: isReact,
      vue: ext === '.vue' || hasAdapters,
      svelte: ext === '.svelte' || hasAdapters,
      astro: ext === '.astro' || hasAdapters,
      vanilla: ext === '.html' || rel in VANILLA_TWINS,
    },
    tokens_only: true,
    variants,
    states,
  }
})

// ---- assertions -------------------------------------------------------
const failures = []
const seen = new Map()
for (const c of components) {
  if (seen.has(c.path)) failures.push(`duplicate index entry: ${c.path}`)
  seen.set(c.path, c)
  if (!FAMILIES.includes(c.family)) failures.push(`${c.path}: family "${c.family}" not in the 26`)
}
for (const rel of indexed) {
  if (!seen.has(`core/components-library/${rel}`)) failures.push(`library file not indexed: ${rel}`)
}
const ids = new Set()
for (const c of components) {
  if (ids.has(c.id)) failures.push(`duplicate id: ${c.id}`)
  ids.add(c.id)
}
for (const fam of FAMILIES) {
  const inFam = components.filter((c) => c.family === fam)
  if (!inFam.some((c) => c.path.endsWith('.tsx'))) failures.push(`family ${fam}: no React (.tsx) entry`)
  if (!inFam.some((c) => c.path.endsWith('.html'))) failures.push(`family ${fam}: no vanilla (.html) entry`)
}

const countBy = (key) => {
  const out = {}
  for (const c of components) out[c[key]] = (out[c[key]] ?? 0) + 1
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)))
}

const catalogue = {
  kit_version: '20.2.0',
  generated_from: 'core/components-library/** via scripts/build-catalogue.mjs (deterministic; no timestamp)',
  families: FAMILIES,
  exclusions: exclusions.map((rel) => `core/components-library/${rel}`),
  totals: {
    components: components.length,
    by_family: Object.fromEntries(FAMILIES.map((f) => [f, components.filter((c) => c.family === f).length])),
    by_source: countBy('source'),
    by_route: countBy('route'),
  },
  components,
}

const json = JSON.stringify(catalogue, null, 2) + '\n'
const jsonPath = join(LIB, 'catalogue.json')

function renderMd() {
  const rows = (obj) => Object.entries(obj).map(([k, v]) => `| ${k} | ${v} |`).join('\n')
  const famRows = FAMILIES.map((f) => {
    const inFam = components.filter((c) => c.family === f)
    const react = inFam.filter((c) => c.path.endsWith('.tsx')).length
    const vanilla = inFam.filter((c) => c.path.endsWith('.html')).length
    return `| ${f} | ${inFam.length} | ${react} | ${vanilla} |`
  }).join('\n')
  return `# Component catalogue — Frontend UI Harness v20.0.0

Machine index: \`catalogue.json\` (same folder). Regenerate both with
\`node scripts/build-catalogue.mjs\`; verify without writing with
\`node scripts/build-catalogue.mjs --check\`. The build is deterministic
(no timestamps) and fails if any library file is unindexed, any family
lacks a React or vanilla entry, or any id collides.

**${components.length} components** across **${FAMILIES.length} families**.
Excluded from the index: ${exclusions.map((e) => `\`${e}\``).join(', ')}.

## How to query

\`\`\`bash
# every component in a family
jq '.components[] | select(.family=="pricing") | .path' core/components-library/catalogue.json
# everything usable in Vue today (honest flags — proof set only)
jq '.components[] | select(.frameworks.vue) | .path' core/components-library/catalogue.json
# clean-room entries and their attribution
jq '.components[] | select(.route=="clean-room") | {path, attribution}' core/components-library/catalogue.json
# family totals
jq '.totals.by_family' core/components-library/catalogue.json
\`\`\`

Framework flags are per-component and honest: \`next\` is true for every
React entry (Next.js uses the React originals directly — add
\`"use client"\` for hook/motion components in the App Router);
\`vue\`/\`svelte\`/\`astro\` are true only for the four proof conversions
in \`adapters/\` (see \`adapters/ADAPTERS.md\`); \`vanilla\` is true for
vanilla files and React components with a named twin in \`vanilla/\`
(every family has at least one vanilla twin regardless).

Routes: \`adapted\` (MIT source, re-tokenised), \`remix\` (pattern
re-implementation), \`clean-room\` (original code, terms-restricted
source, no upstream material), \`distilled-archetype\` (own-words
pattern distillation), \`original\` (written for this kit). Licence and
attribution detail: \`THIRD-PARTY-NOTICES.md\` at the kit root.

## Counts by family

| Family | Total | React | Vanilla |
|---|---|---|---|
${famRows}

## Counts by source

| Source | Count |
|---|---|
${rows(catalogue.totals.by_source)}

## Counts by route

| Route | Count |
|---|---|
${rows(catalogue.totals.by_route)}
`
}

if (failures.length) {
  console.error(`build-catalogue: ${failures.length} assertion failure(s)`)
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}

if (checkOnly) {
  if (!existsSync(jsonPath) || readFileSync(jsonPath, 'utf8') !== json) {
    console.error('build-catalogue: catalogue.json is stale — run node scripts/build-catalogue.mjs')
    process.exit(1)
  }
  console.log(`build-catalogue: check OK — ${components.length} components, ${FAMILIES.length} families, catalogue.json current`)
} else {
  writeFileSync(jsonPath, json)
  writeFileSync(join(LIB, 'catalogue.md'), renderMd())
  console.log(`build-catalogue: wrote catalogue.json + catalogue.md — ${components.length} components, ${FAMILIES.length} families`)
  console.log(`  by source: ${JSON.stringify(catalogue.totals.by_source)}`)
  console.log(`  by route:  ${JSON.stringify(catalogue.totals.by_route)}`)
  console.log(`  exclusions: ${exclusions.join(', ') || 'none'}`)
}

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
  // v20.3.0 curated sources
  'watermelon/SplitAccordion.tsx': 'faq',
  'vanilla/watermelon-split-accordion.html': 'faq',
  'watermelon/KanbanBoard.tsx': 'features',
  'vanilla/watermelon-kanban-board.html': 'features',
  'watermelon/CommandMenuList.tsx': 'nav',
  'vanilla/watermelon-command-menu-list.html': 'nav',
  'watermelon/PricingSwitchCards.tsx': 'pricing',
  'vanilla/watermelon-pricing-switch-cards.html': 'pricing',
  'watermelon/ActivityFeed.tsx': 'timeline',
  'vanilla/watermelon-activity-feed.html': 'timeline',
  'motion/LayoutAccordion.tsx': 'faq',
  'vanilla/motion-layout-accordion.html': 'faq',
  'motion/ScrollProgressBar.tsx': 'animation-transition',
  'vanilla/motion-scroll-progress-bar.html': 'animation-transition',
  'motion/MagneticButton.tsx': 'cta',
  'vanilla/motion-magnetic-button.html': 'cta',
  'motion/WordRevealHeading.tsx': 'hero',
  'vanilla/motion-word-reveal-heading.html': 'hero',
  'motion/SharedLayoutTabs.tsx': 'features',
  'vanilla/motion-shared-layout-tabs.html': 'features',
  'scrolltide/ScrollLoopHero.tsx': 'hero',
  'vanilla/scrolltide-scroll-loop-hero.html': 'hero',
  'scrolltide/LayeredParallaxBand.tsx': 'animation-transition',
  'vanilla/scrolltide-layered-parallax-band.html': 'animation-transition',
  'scrolltide/HorizontalReel.tsx': 'gallery',
  'vanilla/scrolltide-horizontal-reel.html': 'gallery',
  'scrolltide/SelfDrawingPath.tsx': 'animation-transition',
  'vanilla/scrolltide-self-drawing-path.html': 'animation-transition',
  'scrolltide/RevealStack.tsx': 'features',
  'vanilla/scrolltide-reveal-stack.html': 'features',
  'threeui/HorizonScene.tsx': 'hero',
  'vanilla/threeui-horizon-scene.html': 'hero',
  'threeui/OrbitCards.tsx': 'gallery',
  'vanilla/threeui-orbit-cards.html': 'gallery',
  'threeui/ParticleField.tsx': 'animation-transition',
  'vanilla/threeui-particle-field.html': 'animation-transition',
  'threeui/TiltStage.tsx': 'features',
  'vanilla/threeui-tilt-stage.html': 'features',
  'threeui/GlobePoints.tsx': 'animation-transition',
  'vanilla/threeui-globe-points.html': 'animation-transition',
  'smoothui/SmoothDisclosure.tsx': 'faq',
  'vanilla/smoothui-smooth-disclosure.html': 'faq',
  'smoothui/SmoothTabs.tsx': 'features',
  'vanilla/smoothui-smooth-tabs.html': 'features',
  'smoothui/SmoothMarquee.tsx': 'marquee',
  'vanilla/smoothui-smooth-marquee.html': 'marquee',
  'smoothui/SmoothCounter.tsx': 'stats',
  'vanilla/smoothui-smooth-counter.html': 'stats',
  'smoothui/SmoothToastStack.tsx': 'announcement',
  'vanilla/smoothui-smooth-toast-stack.html': 'announcement',
  'canvasui/CanvasRippleField.tsx': 'animation-transition',
  'vanilla/canvasui-canvas-ripple-field.html': 'animation-transition',
  'canvasui/CanvasParticleDissolve.tsx': 'animation-transition',
  'vanilla/canvasui-canvas-particle-dissolve.html': 'animation-transition',
  'canvasui/CanvasFluidTrail.tsx': 'animation-transition',
  'vanilla/canvasui-canvas-fluid-trail.html': 'animation-transition',
  'unlumen/LumenGlowCard.tsx': 'bento',
  'vanilla/unlumen-lumen-glow-card.html': 'bento',
  'unlumen/LumenBeamDivider.tsx': 'features',
  'vanilla/unlumen-lumen-beam-divider.html': 'features',
  'unlumen/LumenSpotlightGrid.tsx': 'bento',
  'vanilla/unlumen-lumen-spotlight-grid.html': 'bento',
  'threeui/AmberHalftone.tsx': 'animation-transition',
  'vanilla/threeui-amber-halftone.html': 'animation-transition',
  'threeui/AnimatedTopDock.tsx': 'nav',
  'vanilla/threeui-animated-top-dock.html': 'nav',
  'threeui/AudioWordmark.tsx': 'animation-transition',
  'vanilla/threeui-audio-wordmark.html': 'animation-transition',
  'threeui/BallStudy.tsx': 'animation-transition',
  'vanilla/threeui-ball-study.html': 'animation-transition',
  'threeui/BellFieldBackground.tsx': 'animation-transition',
  'vanilla/threeui-bell-field-background.html': 'animation-transition',
  'threeui/BrandOrbs.tsx': 'animation-transition',
  'vanilla/threeui-brand-orbs.html': 'animation-transition',
  'threeui/CharacterCarousel.tsx': 'gallery',
  'vanilla/threeui-character-carousel.html': 'gallery',
  'threeui/CharacterFilmstrip.tsx': 'gallery',
  'vanilla/threeui-character-filmstrip.html': 'gallery',
  'threeui/CharacterWave.tsx': 'animation-transition',
  'vanilla/threeui-character-wave.html': 'animation-transition',
  'threeui/CircleButtons.tsx': 'cta',
  'vanilla/threeui-circle-buttons.html': 'cta',
  'threeui/ClothStudy.tsx': 'animation-transition',
  'vanilla/threeui-cloth-study.html': 'animation-transition',
  'threeui/CloudField.tsx': 'animation-transition',
  'vanilla/threeui-cloud-field.html': 'animation-transition',
  'threeui/CondensationBackground.tsx': 'animation-transition',
  'vanilla/threeui-condensation-background.html': 'animation-transition',
  'threeui/ConnectivityGraph.tsx': 'animation-transition',
  'vanilla/threeui-connectivity-graph.html': 'animation-transition',
  'threeui/ConstellationField.tsx': 'animation-transition',
  'vanilla/threeui-constellation-field.html': 'animation-transition',
  'threeui/CrtBackground.tsx': 'animation-transition',
  'vanilla/threeui-crt-background.html': 'animation-transition',
  'threeui/DataField.tsx': 'animation-transition',
  'vanilla/threeui-data-field.html': 'animation-transition',
  'threeui/DefenseLines.tsx': 'animation-transition',
  'vanilla/threeui-defense-lines.html': 'animation-transition',
  'threeui/DiagnosticsPanel.tsx': 'stats',
  'vanilla/threeui-diagnostics-panel.html': 'stats',
  'threeui/DimensionalField.tsx': 'animation-transition',
  'vanilla/threeui-dimensional-field.html': 'animation-transition',
  'threeui/DotBorderButton.tsx': 'cta',
  'vanilla/threeui-dot-border-button.html': 'cta',
  'threeui/DotMatrixBackground.tsx': 'animation-transition',
  'vanilla/threeui-dot-matrix-background.html': 'animation-transition',
  'threeui/EditorialIntroSection.tsx': 'hero',
  'vanilla/threeui-editorial-intro-section.html': 'hero',
  'threeui/ElementsBackground.tsx': 'animation-transition',
  'vanilla/threeui-elements-background.html': 'animation-transition',
  'threeui/ElementsCollection.tsx': 'gallery',
  'vanilla/threeui-elements-collection.html': 'gallery',
  'threeui/EmberStorm.tsx': 'animation-transition',
  'vanilla/threeui-ember-storm.html': 'animation-transition',
  'threeui/EmeraldHorizonBackground.tsx': 'animation-transition',
  'vanilla/threeui-emerald-horizon-background.html': 'animation-transition',
  'threeui/ExpanseField.tsx': 'animation-transition',
  'vanilla/threeui-expanse-field.html': 'animation-transition',
  'threeui/FloatingDotsCta.tsx': 'cta',
  'vanilla/threeui-floating-dots-cta.html': 'cta',
  'threeui/FlowField.tsx': 'animation-transition',
  'vanilla/threeui-flow-field.html': 'animation-transition',
  'threeui/FluidFieldBackground.tsx': 'animation-transition',
  'vanilla/threeui-fluid-field-background.html': 'animation-transition',
  'threeui/FluxVortex.tsx': 'animation-transition',
  'vanilla/threeui-flux-vortex.html': 'animation-transition',
  'threeui/Gallery.tsx': 'gallery',
  'vanilla/threeui-gallery.html': 'gallery',
  'threeui/GalleryHeading.tsx': 'gallery',
  'vanilla/threeui-gallery-heading.html': 'gallery',
  'threeui/GatewayFlow.tsx': 'animation-transition',
  'vanilla/threeui-gateway-flow.html': 'animation-transition',
  'threeui/GenerateButton.tsx': 'cta',
  'vanilla/threeui-generate-button.html': 'cta',
  'threeui/GenerativeTree.tsx': 'animation-transition',
  'vanilla/threeui-generative-tree.html': 'animation-transition',
  'threeui/GlassmorphismCta.tsx': 'cta',
  'vanilla/threeui-glassmorphism-cta.html': 'cta',
  'threeui/GlobeCollection.tsx': 'gallery',
  'vanilla/threeui-globe-collection.html': 'gallery',
  'threeui/GradientBeamCta.tsx': 'cta',
  'vanilla/threeui-gradient-beam-cta.html': 'cta',
  'threeui/GradientCta.tsx': 'cta',
  'vanilla/threeui-gradient-cta.html': 'cta',
  'threeui/GradientPillButton.tsx': 'cta',
  'vanilla/threeui-gradient-pill-button.html': 'cta',
  'threeui/HalftoneFlow.tsx': 'animation-transition',
  'vanilla/threeui-halftone-flow.html': 'animation-transition',
  'threeui/IgnitionButton.tsx': 'cta',
  'vanilla/threeui-ignition-button.html': 'cta',
  'threeui/InductionButton.tsx': 'cta',
  'vanilla/threeui-induction-button.html': 'cta',
  'threeui/InterfaceLines.tsx': 'animation-transition',
  'vanilla/threeui-interface-lines.html': 'animation-transition',
  'threeui/LaserCollection.tsx': 'gallery',
  'vanilla/threeui-laser-collection.html': 'gallery',
  'threeui/LaunchButton.tsx': 'cta',
  'vanilla/threeui-launch-button.html': 'cta',
  'threeui/LiquidFormBackground.tsx': 'animation-transition',
  'vanilla/threeui-liquid-form-background.html': 'animation-transition',
  'threeui/LiquidMetalButton.tsx': 'cta',
  'vanilla/threeui-liquid-metal-button.html': 'cta',
  'threeui/LogicCoreField.tsx': 'animation-transition',
  'vanilla/threeui-logic-core-field.html': 'animation-transition',
  'threeui/LumenCta.tsx': 'cta',
  'vanilla/threeui-lumen-cta.html': 'cta',
  'threeui/MorphingGlyphCloud.tsx': 'animation-transition',
  'vanilla/threeui-morphing-glyph-cloud.html': 'animation-transition',
  'threeui/NebulaBackground.tsx': 'animation-transition',
  'vanilla/threeui-nebula-background.html': 'animation-transition',
  'threeui/NeonTypography.tsx': 'animation-transition',
  'vanilla/threeui-neon-typography.html': 'animation-transition',
  'threeui/NewsletterFooterSection.tsx': 'footer',
  'vanilla/threeui-newsletter-footer-section.html': 'footer',
  'threeui/OrbitalSphereBackground.tsx': 'animation-transition',
  'vanilla/threeui-orbital-sphere-background.html': 'animation-transition',
  'threeui/OutlineTypeflow.tsx': 'animation-transition',
  'vanilla/threeui-outline-typeflow.html': 'animation-transition',
  'threeui/ParticleDrift.tsx': 'animation-transition',
  'vanilla/threeui-particle-drift.html': 'animation-transition',
  'threeui/ParticleNetwork.tsx': 'animation-transition',
  'vanilla/threeui-particle-network.html': 'animation-transition',
  'threeui/ParticleWordmark.tsx': 'animation-transition',
  'vanilla/threeui-particle-wordmark.html': 'animation-transition',
  'threeui/PerformanceGauges.tsx': 'stats',
  'vanilla/threeui-performance-gauges.html': 'stats',
  'threeui/PlasmaButton.tsx': 'cta',
  'vanilla/threeui-plasma-button.html': 'cta',
  'threeui/PortalFieldCollection.tsx': 'gallery',
  'vanilla/threeui-portal-field-collection.html': 'gallery',
  'threeui/PredictiveArcCanvas.tsx': 'animation-transition',
  'vanilla/threeui-predictive-arc-canvas.html': 'animation-transition',
  'threeui/RectangleButtons.tsx': 'cta',
  'vanilla/threeui-rectangle-buttons.html': 'cta',
  'threeui/RibbonFieldBackground.tsx': 'animation-transition',
  'vanilla/threeui-ribbon-field-background.html': 'animation-transition',
  'threeui/RippleStudy.tsx': 'animation-transition',
  'vanilla/threeui-ripple-study.html': 'animation-transition',
  'threeui/SemanticBloom.tsx': 'animation-transition',
  'vanilla/threeui-semantic-bloom.html': 'animation-transition',
  'threeui/ShaderButtons.tsx': 'cta',
  'vanilla/threeui-shader-buttons.html': 'cta',
  'threeui/SkeuomorphicToggle.tsx': 'cta',
  'vanilla/threeui-skeuomorphic-toggle.html': 'cta',
  'threeui/SkeuomorphicToggleCollection.tsx': 'cta',
  'vanilla/threeui-skeuomorphic-toggle-collection.html': 'cta',
  'threeui/SlidingTextCta.tsx': 'cta',
  'vanilla/threeui-sliding-text-cta.html': 'cta',
  'threeui/SparkBadge.tsx': 'cta',
  'vanilla/threeui-spark-badge.html': 'cta',
  'threeui/SpinningBorderButton.tsx': 'cta',
  'vanilla/threeui-spinning-border-button.html': 'cta',
  'threeui/StreamConvergenceBackground.tsx': 'animation-transition',
  'vanilla/threeui-stream-convergence-background.html': 'animation-transition',
  'threeui/StructureFlowCollection.tsx': 'gallery',
  'vanilla/threeui-structure-flow-collection.html': 'gallery',
  'threeui/SylvaHero.tsx': 'hero',
  'vanilla/threeui-sylva-hero.html': 'hero',
  'threeui/TactileButton.tsx': 'cta',
  'vanilla/threeui-tactile-button.html': 'cta',
  'threeui/TextAnimationCollection.tsx': 'gallery',
  'vanilla/threeui-text-animation-collection.html': 'gallery',
  'threeui/TextPathStudies.tsx': 'animation-transition',
  'vanilla/threeui-text-path-studies.html': 'animation-transition',
  'threeui/ThinkingButton.tsx': 'cta',
  'vanilla/threeui-thinking-button.html': 'cta',
  'threeui/ThreeUIIntro.tsx': 'hero',
  'vanilla/threeui-three-uiintro.html': 'hero',
  'threeui/TopoField.tsx': 'animation-transition',
  'vanilla/threeui-topo-field.html': 'animation-transition',
  'threeui/TopologyField.tsx': 'animation-transition',
  'vanilla/threeui-topology-field.html': 'animation-transition',
  'threeui/TypographyVortexCanvas.tsx': 'animation-transition',
  'vanilla/threeui-typography-vortex-canvas.html': 'animation-transition',
  'threeui/UplinkLoader.tsx': 'stats',
  'vanilla/threeui-uplink-loader.html': 'stats',
  'threeui/VoidField.tsx': 'animation-transition',
  'vanilla/threeui-void-field.html': 'animation-transition',
  'threeui/WarpFieldBackground.tsx': 'animation-transition',
  'vanilla/threeui-warp-field-background.html': 'animation-transition',
  'threeui/WireframeForms.tsx': 'animation-transition',
  'vanilla/threeui-wireframe-forms.html': 'animation-transition',
  'threeui/WovenCloth.tsx': 'animation-transition',
  'vanilla/threeui-woven-cloth.html': 'animation-transition',
  'threeui/CursorParticleTrail.tsx': 'animation-transition',
  'vanilla/threeui-cursor-particle-trail.html': 'animation-transition',
  'threeui/CursorMagneticRing.tsx': 'animation-transition',
  'vanilla/threeui-cursor-magnetic-ring.html': 'animation-transition',
  'threeui/CursorSpotlight.tsx': 'hero',
  'vanilla/threeui-cursor-spotlight.html': 'hero',
  'threeui/CursorRippleWake.tsx': 'animation-transition',
  'vanilla/threeui-cursor-ripple-wake.html': 'animation-transition',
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
  'vanilla/watermelon-split-accordion.html': { lineage: 'watermelon', derived_from: 'watermelon', derived_from_component: 'watermelon/SplitAccordion.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SplitAccordion pattern (watermelon); original vanilla code, re-tokenised. Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.' },
  'vanilla/watermelon-kanban-board.html': { lineage: 'watermelon', derived_from: 'watermelon', derived_from_component: 'watermelon/KanbanBoard.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit KanbanBoard pattern (watermelon); original vanilla code, re-tokenised. Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.' },
  'vanilla/watermelon-command-menu-list.html': { lineage: 'watermelon', derived_from: 'watermelon', derived_from_component: 'watermelon/CommandMenuList.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit CommandMenuList pattern (watermelon); original vanilla code, re-tokenised. Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.' },
  'vanilla/watermelon-pricing-switch-cards.html': { lineage: 'watermelon', derived_from: 'watermelon', derived_from_component: 'watermelon/PricingSwitchCards.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit PricingSwitchCards pattern (watermelon); original vanilla code, re-tokenised. Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.' },
  'vanilla/watermelon-activity-feed.html': { lineage: 'watermelon', derived_from: 'watermelon', derived_from_component: 'watermelon/ActivityFeed.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit ActivityFeed pattern (watermelon); original vanilla code, re-tokenised. Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.' },
  'vanilla/motion-layout-accordion.html': { lineage: 'motion', derived_from: 'motion', derived_from_component: 'motion/LayoutAccordion.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit LayoutAccordion pattern (motion); original vanilla code, re-tokenised. Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.' },
  'vanilla/motion-scroll-progress-bar.html': { lineage: 'motion', derived_from: 'motion', derived_from_component: 'motion/ScrollProgressBar.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit ScrollProgressBar pattern (motion); original vanilla code, re-tokenised. Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.' },
  'vanilla/motion-magnetic-button.html': { lineage: 'motion', derived_from: 'motion', derived_from_component: 'motion/MagneticButton.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit MagneticButton pattern (motion); original vanilla code, re-tokenised. Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.' },
  'vanilla/motion-word-reveal-heading.html': { lineage: 'motion', derived_from: 'motion', derived_from_component: 'motion/WordRevealHeading.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit WordRevealHeading pattern (motion); original vanilla code, re-tokenised. Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.' },
  'vanilla/motion-shared-layout-tabs.html': { lineage: 'motion', derived_from: 'motion', derived_from_component: 'motion/SharedLayoutTabs.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SharedLayoutTabs pattern (motion); original vanilla code, re-tokenised. Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.' },
  'vanilla/scrolltide-scroll-loop-hero.html': { lineage: 'scrolltide', derived_from: 'scrolltide', derived_from_component: 'scrolltide/ScrollLoopHero.tsx', route: 'adapted', licence: 'MIT (patterns only)', attribution: 'Vanilla twin of the kit ScrollLoopHero pattern (scrolltide); original vanilla code, re-tokenised. Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.' },
  'vanilla/scrolltide-layered-parallax-band.html': { lineage: 'scrolltide', derived_from: 'scrolltide', derived_from_component: 'scrolltide/LayeredParallaxBand.tsx', route: 'adapted', licence: 'MIT (patterns only)', attribution: 'Vanilla twin of the kit LayeredParallaxBand pattern (scrolltide); original vanilla code, re-tokenised. Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.' },
  'vanilla/scrolltide-horizontal-reel.html': { lineage: 'scrolltide', derived_from: 'scrolltide', derived_from_component: 'scrolltide/HorizontalReel.tsx', route: 'adapted', licence: 'MIT (patterns only)', attribution: 'Vanilla twin of the kit HorizontalReel pattern (scrolltide); original vanilla code, re-tokenised. Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.' },
  'vanilla/scrolltide-self-drawing-path.html': { lineage: 'scrolltide', derived_from: 'scrolltide', derived_from_component: 'scrolltide/SelfDrawingPath.tsx', route: 'adapted', licence: 'MIT (patterns only)', attribution: 'Vanilla twin of the kit SelfDrawingPath pattern (scrolltide); original vanilla code, re-tokenised. Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.' },
  'vanilla/scrolltide-reveal-stack.html': { lineage: 'scrolltide', derived_from: 'scrolltide', derived_from_component: 'scrolltide/RevealStack.tsx', route: 'adapted', licence: 'MIT (patterns only)', attribution: 'Vanilla twin of the kit RevealStack pattern (scrolltide); original vanilla code, re-tokenised. Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.' },
  'vanilla/threeui-horizon-scene.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/HorizonScene.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit HorizonScene pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.' },
  'vanilla/threeui-orbit-cards.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/OrbitCards.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit OrbitCards pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.' },
  'vanilla/threeui-particle-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ParticleField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ParticleField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.' },
  'vanilla/threeui-tilt-stage.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TiltStage.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TiltStage pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.' },
  'vanilla/threeui-globe-points.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GlobePoints.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GlobePoints pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.' },
  'vanilla/smoothui-smooth-disclosure.html': { lineage: 'smoothui', derived_from: 'smoothui', derived_from_component: 'smoothui/SmoothDisclosure.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SmoothDisclosure pattern (smoothui); original vanilla code, re-tokenised. Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.' },
  'vanilla/smoothui-smooth-tabs.html': { lineage: 'smoothui', derived_from: 'smoothui', derived_from_component: 'smoothui/SmoothTabs.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SmoothTabs pattern (smoothui); original vanilla code, re-tokenised. Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.' },
  'vanilla/smoothui-smooth-marquee.html': { lineage: 'smoothui', derived_from: 'smoothui', derived_from_component: 'smoothui/SmoothMarquee.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SmoothMarquee pattern (smoothui); original vanilla code, re-tokenised. Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.' },
  'vanilla/smoothui-smooth-counter.html': { lineage: 'smoothui', derived_from: 'smoothui', derived_from_component: 'smoothui/SmoothCounter.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SmoothCounter pattern (smoothui); original vanilla code, re-tokenised. Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.' },
  'vanilla/smoothui-smooth-toast-stack.html': { lineage: 'smoothui', derived_from: 'smoothui', derived_from_component: 'smoothui/SmoothToastStack.tsx', route: 'adapted', licence: 'MIT', attribution: 'Vanilla twin of the kit SmoothToastStack pattern (smoothui); original vanilla code, re-tokenised. Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.' },
  'vanilla/canvasui-canvas-ripple-field.html': { lineage: 'canvasui', derived_from: 'canvasui', derived_from_component: 'canvasui/CanvasRippleField.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Canvas UI not ported (Commons Clause)', attribution: 'Vanilla twin of the kit CanvasRippleField pattern (canvasui); original vanilla code, re-tokenised. Original generic canvas pattern; Canvas UI components not copied/ported (MIT+Commons Clause bans redistribution/ports).' },
  'vanilla/canvasui-canvas-particle-dissolve.html': { lineage: 'canvasui', derived_from: 'canvasui', derived_from_component: 'canvasui/CanvasParticleDissolve.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Canvas UI not ported (Commons Clause)', attribution: 'Vanilla twin of the kit CanvasParticleDissolve pattern (canvasui); original vanilla code, re-tokenised. Original generic canvas pattern; Canvas UI components not copied/ported (MIT+Commons Clause bans redistribution/ports).' },
  'vanilla/canvasui-canvas-fluid-trail.html': { lineage: 'canvasui', derived_from: 'canvasui', derived_from_component: 'canvasui/CanvasFluidTrail.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Canvas UI not ported (Commons Clause)', attribution: 'Vanilla twin of the kit CanvasFluidTrail pattern (canvasui); original vanilla code, re-tokenised. Original generic canvas pattern; Canvas UI components not copied/ported (MIT+Commons Clause bans redistribution/ports).' },
  'vanilla/unlumen-lumen-glow-card.html': { lineage: 'unlumen', derived_from: 'unlumen', derived_from_component: 'unlumen/LumenGlowCard.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Unlumen not ported (stricter licence route)', attribution: 'Vanilla twin of the kit LumenGlowCard pattern (unlumen); original vanilla code, re-tokenised. Original generic luminous pattern; Unlumen components not copied/ported (licence page bans kit redistribution).' },
  'vanilla/unlumen-lumen-beam-divider.html': { lineage: 'unlumen', derived_from: 'unlumen', derived_from_component: 'unlumen/LumenBeamDivider.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Unlumen not ported (stricter licence route)', attribution: 'Vanilla twin of the kit LumenBeamDivider pattern (unlumen); original vanilla code, re-tokenised. Original generic luminous pattern; Unlumen components not copied/ported (licence page bans kit redistribution).' },
  'vanilla/unlumen-lumen-spotlight-grid.html': { lineage: 'unlumen', derived_from: 'unlumen', derived_from_component: 'unlumen/LumenSpotlightGrid.tsx', route: 'distilled-archetype', licence: 'Apache-2.0 (kit) — original; Unlumen not ported (stricter licence route)', attribution: 'Vanilla twin of the kit LumenSpotlightGrid pattern (unlumen); original vanilla code, re-tokenised. Original generic luminous pattern; Unlumen components not copied/ported (licence page bans kit redistribution).' },
  'vanilla/threeui-amber-halftone.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/AmberHalftone.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit AmberHalftone pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-animated-top-dock.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/AnimatedTopDock.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit AnimatedTopDock pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-audio-wordmark.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/AudioWordmark.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit AudioWordmark pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-ball-study.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/BallStudy.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit BallStudy pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-bell-field-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/BellFieldBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit BellFieldBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-brand-orbs.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/BrandOrbs.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit BrandOrbs pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-character-carousel.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CharacterCarousel.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CharacterCarousel pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-character-filmstrip.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CharacterFilmstrip.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CharacterFilmstrip pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-character-wave.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CharacterWave.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CharacterWave pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-circle-buttons.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CircleButtons.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CircleButtons pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cloth-study.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ClothStudy.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ClothStudy pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cloud-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CloudField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CloudField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-condensation-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CondensationBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CondensationBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-connectivity-graph.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ConnectivityGraph.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ConnectivityGraph pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-constellation-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ConstellationField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ConstellationField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-crt-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CrtBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CrtBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-data-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DataField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DataField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-defense-lines.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DefenseLines.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DefenseLines pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-diagnostics-panel.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DiagnosticsPanel.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DiagnosticsPanel pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-dimensional-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DimensionalField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DimensionalField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-dot-border-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DotBorderButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DotBorderButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-dot-matrix-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/DotMatrixBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit DotMatrixBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-editorial-intro-section.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/EditorialIntroSection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit EditorialIntroSection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-elements-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ElementsBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ElementsBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-elements-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ElementsCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ElementsCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-ember-storm.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/EmberStorm.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit EmberStorm pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-emerald-horizon-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/EmeraldHorizonBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit EmeraldHorizonBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-expanse-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ExpanseField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ExpanseField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-floating-dots-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/FloatingDotsCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit FloatingDotsCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-flow-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/FlowField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit FlowField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-fluid-field-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/FluidFieldBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit FluidFieldBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-flux-vortex.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/FluxVortex.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit FluxVortex pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gallery.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/Gallery.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit Gallery pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gallery-heading.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GalleryHeading.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GalleryHeading pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gateway-flow.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GatewayFlow.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GatewayFlow pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-generate-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GenerateButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GenerateButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-generative-tree.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GenerativeTree.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GenerativeTree pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-glassmorphism-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GlassmorphismCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GlassmorphismCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-globe-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GlobeCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GlobeCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gradient-beam-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GradientBeamCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GradientBeamCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gradient-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GradientCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GradientCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-gradient-pill-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/GradientPillButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit GradientPillButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-halftone-flow.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/HalftoneFlow.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit HalftoneFlow pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-ignition-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/IgnitionButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit IgnitionButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-induction-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/InductionButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit InductionButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-interface-lines.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/InterfaceLines.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit InterfaceLines pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-laser-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LaserCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LaserCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-launch-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LaunchButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LaunchButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-liquid-form-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LiquidFormBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LiquidFormBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-liquid-metal-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LiquidMetalButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LiquidMetalButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-logic-core-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LogicCoreField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LogicCoreField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-lumen-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/LumenCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit LumenCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-morphing-glyph-cloud.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/MorphingGlyphCloud.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit MorphingGlyphCloud pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-nebula-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/NebulaBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit NebulaBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-neon-typography.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/NeonTypography.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit NeonTypography pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-newsletter-footer-section.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/NewsletterFooterSection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit NewsletterFooterSection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-orbital-sphere-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/OrbitalSphereBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit OrbitalSphereBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-outline-typeflow.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/OutlineTypeflow.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit OutlineTypeflow pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-particle-drift.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ParticleDrift.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ParticleDrift pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-particle-network.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ParticleNetwork.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ParticleNetwork pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-particle-wordmark.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ParticleWordmark.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ParticleWordmark pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-performance-gauges.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/PerformanceGauges.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit PerformanceGauges pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-plasma-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/PlasmaButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit PlasmaButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-portal-field-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/PortalFieldCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit PortalFieldCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-predictive-arc-canvas.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/PredictiveArcCanvas.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit PredictiveArcCanvas pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-rectangle-buttons.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/RectangleButtons.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit RectangleButtons pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-ribbon-field-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/RibbonFieldBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit RibbonFieldBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-ripple-study.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/RippleStudy.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit RippleStudy pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-semantic-bloom.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SemanticBloom.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SemanticBloom pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-shader-buttons.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ShaderButtons.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ShaderButtons pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-skeuomorphic-toggle.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SkeuomorphicToggle.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SkeuomorphicToggle pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-skeuomorphic-toggle-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SkeuomorphicToggleCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SkeuomorphicToggleCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-sliding-text-cta.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SlidingTextCta.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SlidingTextCta pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-spark-badge.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SparkBadge.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SparkBadge pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-spinning-border-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SpinningBorderButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SpinningBorderButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-stream-convergence-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/StreamConvergenceBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit StreamConvergenceBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-structure-flow-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/StructureFlowCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit StructureFlowCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-sylva-hero.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/SylvaHero.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit SylvaHero pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-tactile-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TactileButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TactileButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-text-animation-collection.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TextAnimationCollection.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TextAnimationCollection pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-text-path-studies.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TextPathStudies.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TextPathStudies pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-thinking-button.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ThinkingButton.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ThinkingButton pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-three-uiintro.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/ThreeUIIntro.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit ThreeUIIntro pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-topo-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TopoField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TopoField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-topology-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TopologyField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TopologyField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-typography-vortex-canvas.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/TypographyVortexCanvas.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit TypographyVortexCanvas pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-uplink-loader.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/UplinkLoader.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit UplinkLoader pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-void-field.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/VoidField.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit VoidField pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-warp-field-background.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/WarpFieldBackground.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit WarpFieldBackground pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-wireframe-forms.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/WireframeForms.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit WireframeForms pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-woven-cloth.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/WovenCloth.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit WovenCloth pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cursor-particle-trail.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CursorParticleTrail.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CursorParticleTrail pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cursor-magnetic-ring.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CursorMagneticRing.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CursorMagneticRing pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cursor-spotlight.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CursorSpotlight.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CursorSpotlight pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
  'vanilla/threeui-cursor-ripple-wake.html': { lineage: 'threeui', derived_from: 'threeui', derived_from_component: 'threeui/CursorRippleWake.tsx', route: 'adapted', licence: 'MIT (Community only)', attribution: 'Vanilla twin of the kit CursorRippleWake pattern (threeui); original vanilla code, re-tokenised. Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted.' },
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
  watermelon: 'features', motion: 'animation-transition', scrolltide: 'animation-transition',
  threeui: 'animation-transition', smoothui: 'features', canvasui: 'animation-transition', unlumen: 'bento',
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
  watermelon: { source: 'watermelon', licence: 'MIT', attribution: 'Adapted from Watermelon UI (WatermelonCorp/watermelon-platform), MIT; re-tokenised.', route: 'adapted' },
  motion: { source: 'motion', licence: 'MIT', attribution: 'Pattern after Motion core (motiondivision/motion), MIT; Motion+ omitted; original code, re-tokenised.', route: 'adapted' },
  scrolltide: { source: 'scrolltide', licence: 'MIT (patterns only)', attribution: 'Adapted from Scrolltide MIT skill patterns (scrolltide/ai-studio-skill); library builds/assets omitted per dual licence; re-tokenised.', route: 'adapted' },
  threeui: { source: 'threeui', licence: 'MIT (Community only)', attribution: 'Adapted from ThreeUI Community (MengTo/threeui), MIT; Pro/Beta omitted, no remote thumbnails; original canvas-lite code.', route: 'adapted' },
  smoothui: { source: 'smoothui', licence: 'MIT', attribution: 'Adapted from Smooth UI (educlopez/smoothui), MIT; re-tokenised.', route: 'adapted' },
  canvasui: { source: 'canvasui', licence: 'Apache-2.0 (kit) — original; Canvas UI not ported (Commons Clause)', attribution: 'Original generic canvas pattern; Canvas UI components not copied/ported (MIT+Commons Clause bans redistribution/ports).', route: 'distilled-archetype' },
  unlumen: { source: 'unlumen', licence: 'Apache-2.0 (kit) — original; Unlumen not ported (stricter licence route)', attribution: 'Original generic luminous pattern; Unlumen components not copied/ported (licence page bans kit redistribution).', route: 'distilled-archetype' },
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
  'watermelon/SplitAccordion.tsx': 'vanilla/watermelon-split-accordion.html',
  'watermelon/KanbanBoard.tsx': 'vanilla/watermelon-kanban-board.html',
  'watermelon/CommandMenuList.tsx': 'vanilla/watermelon-command-menu-list.html',
  'watermelon/PricingSwitchCards.tsx': 'vanilla/watermelon-pricing-switch-cards.html',
  'watermelon/ActivityFeed.tsx': 'vanilla/watermelon-activity-feed.html',
  'motion/LayoutAccordion.tsx': 'vanilla/motion-layout-accordion.html',
  'motion/ScrollProgressBar.tsx': 'vanilla/motion-scroll-progress-bar.html',
  'motion/MagneticButton.tsx': 'vanilla/motion-magnetic-button.html',
  'motion/WordRevealHeading.tsx': 'vanilla/motion-word-reveal-heading.html',
  'motion/SharedLayoutTabs.tsx': 'vanilla/motion-shared-layout-tabs.html',
  'scrolltide/ScrollLoopHero.tsx': 'vanilla/scrolltide-scroll-loop-hero.html',
  'scrolltide/LayeredParallaxBand.tsx': 'vanilla/scrolltide-layered-parallax-band.html',
  'scrolltide/HorizontalReel.tsx': 'vanilla/scrolltide-horizontal-reel.html',
  'scrolltide/SelfDrawingPath.tsx': 'vanilla/scrolltide-self-drawing-path.html',
  'scrolltide/RevealStack.tsx': 'vanilla/scrolltide-reveal-stack.html',
  'threeui/HorizonScene.tsx': 'vanilla/threeui-horizon-scene.html',
  'threeui/OrbitCards.tsx': 'vanilla/threeui-orbit-cards.html',
  'threeui/ParticleField.tsx': 'vanilla/threeui-particle-field.html',
  'threeui/TiltStage.tsx': 'vanilla/threeui-tilt-stage.html',
  'threeui/GlobePoints.tsx': 'vanilla/threeui-globe-points.html',
  'smoothui/SmoothDisclosure.tsx': 'vanilla/smoothui-smooth-disclosure.html',
  'smoothui/SmoothTabs.tsx': 'vanilla/smoothui-smooth-tabs.html',
  'smoothui/SmoothMarquee.tsx': 'vanilla/smoothui-smooth-marquee.html',
  'smoothui/SmoothCounter.tsx': 'vanilla/smoothui-smooth-counter.html',
  'smoothui/SmoothToastStack.tsx': 'vanilla/smoothui-smooth-toast-stack.html',
  'canvasui/CanvasRippleField.tsx': 'vanilla/canvasui-canvas-ripple-field.html',
  'canvasui/CanvasParticleDissolve.tsx': 'vanilla/canvasui-canvas-particle-dissolve.html',
  'canvasui/CanvasFluidTrail.tsx': 'vanilla/canvasui-canvas-fluid-trail.html',
  'unlumen/LumenGlowCard.tsx': 'vanilla/unlumen-lumen-glow-card.html',
  'unlumen/LumenBeamDivider.tsx': 'vanilla/unlumen-lumen-beam-divider.html',
  'unlumen/LumenSpotlightGrid.tsx': 'vanilla/unlumen-lumen-spotlight-grid.html',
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
  kit_version: '20.3.0',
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
  return `# Component catalogue — Frontend UI Harness v20.3.0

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

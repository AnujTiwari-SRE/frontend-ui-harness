# ThreeUI Community checklist — v20.4.0 (2026-12-15)

v20.4.0: all 100 v20.3 pairs refined in place (catalogue version
1.1.0) — cursor effects pointer-driven, 20 canvas draw modes,
visibility pause/single-rAF/DPR caps; 11 omitted scenes made as
original fictional templates (clean-room, inspiration only).
KageLandingPage remains omitted upstream (Hinoki proved make-it).

Inventory: MengTo/threeui `src/package-components/` at audit time —
103 package components (50 parent components, 164 browse results
upstream; variants collapse into pattern props/variants here).
Licence: Community MIT; Pro/Beta omitted; remote thumbnails not
redistributed; no three.js dependency (canvas-lite originals).

## Built (100 React + vanilla twins)

Curated first five: HorizonScene, OrbitCards, ParticleField,
TiltStage, GlobePoints. Cursor priority: CursorParticleTrail,
CursorMagneticRing, CursorSpotlight, CursorRippleWake
(pointer-events-none, capped DPR/particles, pause offscreen/hidden,
off for touch + reduced-motion, never block clicks).

- AmberHalftone (animation-transition) — `threeui-AmberHalftone` React + `vanilla/threeui-amber-halftone.html`
- AnimatedTopDock (nav) — `threeui-AnimatedTopDock` React + `vanilla/threeui-animated-top-dock.html`
- AudioWordmark (animation-transition) — `threeui-AudioWordmark` React + `vanilla/threeui-audio-wordmark.html`
- BallStudy (animation-transition) — `threeui-BallStudy` React + `vanilla/threeui-ball-study.html`
- BellFieldBackground (animation-transition) — `threeui-BellFieldBackground` React + `vanilla/threeui-bell-field-background.html`
- BrandOrbs (animation-transition) — `threeui-BrandOrbs` React + `vanilla/threeui-brand-orbs.html`
- CharacterCarousel (gallery) — `threeui-CharacterCarousel` React + `vanilla/threeui-character-carousel.html`
- CharacterFilmstrip (gallery) — `threeui-CharacterFilmstrip` React + `vanilla/threeui-character-filmstrip.html`
- CharacterWave (animation-transition) — `threeui-CharacterWave` React + `vanilla/threeui-character-wave.html`
- CircleButtons (cta) — `threeui-CircleButtons` React + `vanilla/threeui-circle-buttons.html`
- ClothStudy (animation-transition) — `threeui-ClothStudy` React + `vanilla/threeui-cloth-study.html`
- CloudField (animation-transition) — `threeui-CloudField` React + `vanilla/threeui-cloud-field.html`
- CondensationBackground (animation-transition) — `threeui-CondensationBackground` React + `vanilla/threeui-condensation-background.html`
- ConnectivityGraph (animation-transition) — `threeui-ConnectivityGraph` React + `vanilla/threeui-connectivity-graph.html`
- ConstellationField (animation-transition) — `threeui-ConstellationField` React + `vanilla/threeui-constellation-field.html`
- CrtBackground (animation-transition) — `threeui-CrtBackground` React + `vanilla/threeui-crt-background.html`
- DataField (animation-transition) — `threeui-DataField` React + `vanilla/threeui-data-field.html`
- DefenseLines (animation-transition) — `threeui-DefenseLines` React + `vanilla/threeui-defense-lines.html`
- DiagnosticsPanel (stats) — `threeui-DiagnosticsPanel` React + `vanilla/threeui-diagnostics-panel.html`
- DimensionalField (animation-transition) — `threeui-DimensionalField` React + `vanilla/threeui-dimensional-field.html`
- DotBorderButton (cta) — `threeui-DotBorderButton` React + `vanilla/threeui-dot-border-button.html`
- DotMatrixBackground (animation-transition) — `threeui-DotMatrixBackground` React + `vanilla/threeui-dot-matrix-background.html`
- EditorialIntroSection (hero) — `threeui-EditorialIntroSection` React + `vanilla/threeui-editorial-intro-section.html`
- ElementsBackground (animation-transition) — `threeui-ElementsBackground` React + `vanilla/threeui-elements-background.html`
- ElementsCollection (gallery) — `threeui-ElementsCollection` React + `vanilla/threeui-elements-collection.html`
- EmberStorm (animation-transition) — `threeui-EmberStorm` React + `vanilla/threeui-ember-storm.html`
- EmeraldHorizonBackground (animation-transition) — `threeui-EmeraldHorizonBackground` React + `vanilla/threeui-emerald-horizon-background.html`
- ExpanseField (animation-transition) — `threeui-ExpanseField` React + `vanilla/threeui-expanse-field.html`
- FloatingDotsCta (cta) — `threeui-FloatingDotsCta` React + `vanilla/threeui-floating-dots-cta.html`
- FlowField (animation-transition) — `threeui-FlowField` React + `vanilla/threeui-flow-field.html`
- FluidFieldBackground (animation-transition) — `threeui-FluidFieldBackground` React + `vanilla/threeui-fluid-field-background.html`
- FluxVortex (animation-transition) — `threeui-FluxVortex` React + `vanilla/threeui-flux-vortex.html`
- Gallery (gallery) — `threeui-Gallery` React + `vanilla/threeui-gallery.html`
- GalleryHeading (gallery) — `threeui-GalleryHeading` React + `vanilla/threeui-gallery-heading.html`
- GatewayFlow (animation-transition) — `threeui-GatewayFlow` React + `vanilla/threeui-gateway-flow.html`
- GenerateButton (cta) — `threeui-GenerateButton` React + `vanilla/threeui-generate-button.html`
- GenerativeTree (animation-transition) — `threeui-GenerativeTree` React + `vanilla/threeui-generative-tree.html`
- GlassmorphismCta (cta) — `threeui-GlassmorphismCta` React + `vanilla/threeui-glassmorphism-cta.html`
- GlobeCollection (gallery) — `threeui-GlobeCollection` React + `vanilla/threeui-globe-collection.html`
- GradientBeamCta (cta) — `threeui-GradientBeamCta` React + `vanilla/threeui-gradient-beam-cta.html`
- GradientCta (cta) — `threeui-GradientCta` React + `vanilla/threeui-gradient-cta.html`
- GradientPillButton (cta) — `threeui-GradientPillButton` React + `vanilla/threeui-gradient-pill-button.html`
- HalftoneFlow (animation-transition) — `threeui-HalftoneFlow` React + `vanilla/threeui-halftone-flow.html`
- IgnitionButton (cta) — `threeui-IgnitionButton` React + `vanilla/threeui-ignition-button.html`
- InductionButton (cta) — `threeui-InductionButton` React + `vanilla/threeui-induction-button.html`
- InterfaceLines (animation-transition) — `threeui-InterfaceLines` React + `vanilla/threeui-interface-lines.html`
- LaserCollection (gallery) — `threeui-LaserCollection` React + `vanilla/threeui-laser-collection.html`
- LaunchButton (cta) — `threeui-LaunchButton` React + `vanilla/threeui-launch-button.html`
- LiquidFormBackground (animation-transition) — `threeui-LiquidFormBackground` React + `vanilla/threeui-liquid-form-background.html`
- LiquidMetalButton (cta) — `threeui-LiquidMetalButton` React + `vanilla/threeui-liquid-metal-button.html`
- LogicCoreField (animation-transition) — `threeui-LogicCoreField` React + `vanilla/threeui-logic-core-field.html`
- LumenCta (cta) — `threeui-LumenCta` React + `vanilla/threeui-lumen-cta.html`
- MorphingGlyphCloud (animation-transition) — `threeui-MorphingGlyphCloud` React + `vanilla/threeui-morphing-glyph-cloud.html`
- NebulaBackground (animation-transition) — `threeui-NebulaBackground` React + `vanilla/threeui-nebula-background.html`
- NeonTypography (animation-transition) — `threeui-NeonTypography` React + `vanilla/threeui-neon-typography.html`
- NewsletterFooterSection (footer) — `threeui-NewsletterFooterSection` React + `vanilla/threeui-newsletter-footer-section.html`
- OrbitalSphereBackground (animation-transition) — `threeui-OrbitalSphereBackground` React + `vanilla/threeui-orbital-sphere-background.html`
- OutlineTypeflow (animation-transition) — `threeui-OutlineTypeflow` React + `vanilla/threeui-outline-typeflow.html`
- ParticleDrift (animation-transition) — `threeui-ParticleDrift` React + `vanilla/threeui-particle-drift.html`
- ParticleNetwork (animation-transition) — `threeui-ParticleNetwork` React + `vanilla/threeui-particle-network.html`
- ParticleWordmark (animation-transition) — `threeui-ParticleWordmark` React + `vanilla/threeui-particle-wordmark.html`
- PerformanceGauges (stats) — `threeui-PerformanceGauges` React + `vanilla/threeui-performance-gauges.html`
- PlasmaButton (cta) — `threeui-PlasmaButton` React + `vanilla/threeui-plasma-button.html`
- PortalFieldCollection (gallery) — `threeui-PortalFieldCollection` React + `vanilla/threeui-portal-field-collection.html`
- PredictiveArcCanvas (animation-transition) — `threeui-PredictiveArcCanvas` React + `vanilla/threeui-predictive-arc-canvas.html`
- RectangleButtons (cta) — `threeui-RectangleButtons` React + `vanilla/threeui-rectangle-buttons.html`
- RibbonFieldBackground (animation-transition) — `threeui-RibbonFieldBackground` React + `vanilla/threeui-ribbon-field-background.html`
- RippleStudy (animation-transition) — `threeui-RippleStudy` React + `vanilla/threeui-ripple-study.html`
- SemanticBloom (animation-transition) — `threeui-SemanticBloom` React + `vanilla/threeui-semantic-bloom.html`
- ShaderButtons (cta) — `threeui-ShaderButtons` React + `vanilla/threeui-shader-buttons.html`
- SkeuomorphicToggle (cta) — `threeui-SkeuomorphicToggle` React + `vanilla/threeui-skeuomorphic-toggle.html`
- SkeuomorphicToggleCollection (cta) — `threeui-SkeuomorphicToggleCollection` React + `vanilla/threeui-skeuomorphic-toggle-collection.html`
- SlidingTextCta (cta) — `threeui-SlidingTextCta` React + `vanilla/threeui-sliding-text-cta.html`
- SparkBadge (cta) — `threeui-SparkBadge` React + `vanilla/threeui-spark-badge.html`
- SpinningBorderButton (cta) — `threeui-SpinningBorderButton` React + `vanilla/threeui-spinning-border-button.html`
- StreamConvergenceBackground (animation-transition) — `threeui-StreamConvergenceBackground` React + `vanilla/threeui-stream-convergence-background.html`
- StructureFlowCollection (gallery) — `threeui-StructureFlowCollection` React + `vanilla/threeui-structure-flow-collection.html`
- SylvaHero (hero) — `threeui-SylvaHero` React + `vanilla/threeui-sylva-hero.html`
- TactileButton (cta) — `threeui-TactileButton` React + `vanilla/threeui-tactile-button.html`
- TextAnimationCollection (gallery) — `threeui-TextAnimationCollection` React + `vanilla/threeui-text-animation-collection.html`
- TextPathStudies (animation-transition) — `threeui-TextPathStudies` React + `vanilla/threeui-text-path-studies.html`
- ThinkingButton (cta) — `threeui-ThinkingButton` React + `vanilla/threeui-thinking-button.html`
- ThreeUIIntro (hero) — `threeui-ThreeUIIntro` React + `vanilla/threeui-three-uiintro.html`
- TopoField (animation-transition) — `threeui-TopoField` React + `vanilla/threeui-topo-field.html`
- TopologyField (animation-transition) — `threeui-TopologyField` React + `vanilla/threeui-topology-field.html`
- TypographyVortexCanvas (animation-transition) — `threeui-TypographyVortexCanvas` React + `vanilla/threeui-typography-vortex-canvas.html`
- UplinkLoader (stats) — `threeui-UplinkLoader` React + `vanilla/threeui-uplink-loader.html`
- VoidField (animation-transition) — `threeui-VoidField` React + `vanilla/threeui-void-field.html`
- WarpFieldBackground (animation-transition) — `threeui-WarpFieldBackground` React + `vanilla/threeui-warp-field-background.html`
- WireframeForms (animation-transition) — `threeui-WireframeForms` React + `vanilla/threeui-wireframe-forms.html`
- WovenCloth (animation-transition) — `threeui-WovenCloth` React + `vanilla/threeui-woven-cloth.html`
- CursorParticleTrail (animation-transition) — `threeui-CursorParticleTrail` React + `vanilla/threeui-cursor-particle-trail.html`
- CursorMagneticRing (animation-transition) — `threeui-CursorMagneticRing` React + `vanilla/threeui-cursor-magnetic-ring.html`
- CursorSpotlight (hero) — `threeui-CursorSpotlight` React + `vanilla/threeui-cursor-spotlight.html`
- CursorRippleWake (animation-transition) — `threeui-CursorRippleWake` React + `vanilla/threeui-cursor-ripple-wake.html`

## Made-original (11) — v20.4.0 workstream A

Formerly omitted as asset-/scene-bound; now built as original scene
templates inspired by those pieces only — no copied code, imagery,
copy or trade dress, and original fictional subjects throughout.
React is token-only canvas-lite (capped DPR, pause offscreen/hidden,
touch + reduced-motion static fallback, pointer-events-none canvas);
vanilla twins use original token-filled SVG silhouettes. Catalogue
registration is a separate step; ids below are the planned
`threeui-<kebab>` ids.

- TempleNightScene → MoonlitTempleCourtTemplate (hero) — `threeui-moonlit-temple-court-template` React + `vanilla/threeui-moonlit-temple-court-template.html`; fictional Aoi Lantern Court guesthouse
- KoiStudies → KoiPondStudiesTemplate (gallery) — `threeui-koi-pond-studies-template` React + `vanilla/threeui-koi-pond-studies-template.html`; fictional Stillwater Koi Atelier
- JapaneseTowerLandscape → PagodaRidgeOutlookTemplate (hero) — `threeui-pagoda-ridge-outlook-template` React + `vanilla/threeui-pagoda-ridge-outlook-template.html`; fictional Hikari Ridge Watchtower
- LandscapeScene → LayeredValleySceneTemplate (animation-transition) — `threeui-layered-valley-scene-template` React + `vanilla/threeui-layered-valley-scene-template.html`; fictional Ambermere Valley
- BookshelfScene → ReadingRoomShelfTemplate (gallery) — `threeui-reading-room-shelf-template` React + `vanilla/threeui-reading-room-shelf-template.html`; fictional Marigold Reading Room
- BestsellersBookShowcase → StaffPicksBookShowcaseTemplate (product) — `threeui-staff-picks-book-showcase-template` React + `vanilla/threeui-staff-picks-book-showcase-template.html`; fictional Foxglove Books, invented titles
- Sketchbook → FieldSketchbookTemplate (gallery) — `threeui-field-sketchbook-template` React + `vanilla/threeui-field-sketchbook-template.html`; fictional coastal field sketchbook
- EngravedCertificate → EngravedAwardCertificateTemplate (features) — `threeui-engraved-award-certificate-template` React + `vanilla/threeui-engraved-award-certificate-template.html`; fictional Halloway Craft Guild
- CompleteShelfLandingPage → WholeShelfLibraryLandingTemplate (hero) — `threeui-whole-shelf-library-landing-template` React + `vanilla/threeui-whole-shelf-library-landing-template.html`; fictional Shelfmark app, heavy scene canvas-lite
- MengToSketchbookLandingPage → PocketSketchJournalLandingTemplate (hero) — `threeui-pocket-sketch-journal-landing-template` React + `vanilla/threeui-pocket-sketch-journal-landing-template.html`; fictional Pocketfolio journal (upstream name not reused)
- SylvaLivingWorldScene → LivingForestWorldTemplate (hero) — `threeui-living-forest-world-template` React + `vanilla/threeui-living-forest-world-template.html`; fictional Bramblewood Hollow, heavy scene canvas-lite

## Omitted (1) with exact reason

- KageLandingPage — asset-bound landing page (remote imagery)

Variants: upstream free variants collapse into each pattern's
props (heading/description/items) rather than separate catalogue
entries; browse-result count therefore differs from entry count.

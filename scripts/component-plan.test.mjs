// component-plan.test.mjs — v20.2 gate law tests (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  planIdsFromBrief, markersFromHtml, evaluateComponentPlan,
  normaliseStack, stackFromBrief, normaliseConcept, evaluateConceptRepeat,
  conceptNamePriming, evaluateSourceMix,
} from './lib/component-plan.mjs';

test('plan ids from enhance-brief component_plan shape', () => {
  const brief = { component_plan: [
    { catalogue_id: 'vanilla-nav-html', family: 'nav', section: 'nav' },
    { catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' },
  ] };
  assert.deepEqual(planIdsFromBrief(brief), ['vanilla-nav-html', 'sections-cta-band']);
});

test('markers scanned from html and jsx forms', () => {
  const html = '<section data-component="vanilla-hero-html"></section>' +
    "<div data-component='sections-cta-band'></div>" +
    '<Footer data-component={"vanilla-footer-html"} />';
  assert.deepEqual(markersFromHtml(html),
    ['vanilla-hero-html', 'sections-cta-band', 'vanilla-footer-html']);
});

test('missing planned marker fails, extra marker warns', () => {
  const r = evaluateComponentPlan({
    planned: ['a', 'b'], built: ['a', 'c'], recentBuilds: [],
  });
  assert.equal(r.status, 'FAIL');
  assert.deepEqual(r.missing, ['b']);
  assert.deepEqual(r.extra, ['c']);
  assert.equal(r.warnings.length, 1);
});

test('overlap >0.5 warns, >0.8 fails', () => {
  const warn = evaluateComponentPlan({
    planned: ['a', 'b', 'c', 'd'], built: ['a', 'b', 'c', 'd'],
    recentBuilds: [{ project: 'recent', componentPlan: ['a', 'b', 'c', 'x'] }],
  });
  assert.equal(warn.maxOverlap, 0.75);
  assert.equal(warn.status, 'PASS');
  assert.equal(warn.warnings.length, 1);
  const fail = evaluateComponentPlan({
    planned: ['a', 'b'], built: ['a', 'b'],
    recentBuilds: [{ project: 'recent', builtComponents: ['a', 'b'] }],
  });
  assert.equal(fail.maxOverlap, 1);
  assert.equal(fail.status, 'FAIL');
});

// --- v20.2 import / twin evidence, stack picker, concept, quota ---

test('stack normalisation: picker values, aliases, not-specified default', () => {
  assert.deepEqual(
    (({ stack, resolved, aliasFrom }) => ({ stack, resolved, aliasFrom }))(normaliseStack('not-specified')),
    { stack: 'not-specified', resolved: 'react-tailwind', aliasFrom: null });
  assert.equal(normaliseStack('react').stack, 'react-tailwind');
  assert.equal(normaliseStack('react').aliasFrom, 'react');
  assert.equal(normaliseStack('next').stack, 'nextjs');
  assert.equal(normaliseStack('html').stack, 'html-css-js');
  assert.equal(normaliseStack(undefined).missing, true);
  assert.equal(normaliseStack(undefined).resolved, 'react-tailwind');
  assert.equal(normaliseStack('angular').valid, false);
  const fromBrief = stackFromBrief({ request: { stack: 'html' }, stack_reason: 'static' });
  assert.equal(fromBrief.stack, 'html-css-js');
  assert.equal(fromBrief.stack_reason, 'static');
});

test('concept normalisation and repeat evaluation', () => {
  assert.equal(normaliseConcept('Workshop Bench').id, 'workshop-bench');
  assert.equal(normaliseConcept({ id: 'Ledger', metaphor: 'm', scene: 's' }).id, 'ledger');
  const same = evaluateConceptRepeat({
    concept: { id: 'ledger' }, project: 'my-project',
    recentBuilds: [{ project: 'My Project', concept: 'ledger' }],
  });
  assert.equal(same.status, 'fail');
  const other = evaluateConceptRepeat({
    concept: { id: 'ledger' }, project: 'my-project',
    recentBuilds: [{ project: 'someone-else', conceptId: 'ledger' }],
  });
  assert.equal(other.status, 'warn');
  const priming = conceptNamePriming({
    concept: { id: 'cove-descent', metaphor: 'descending into the cove' },
    projectNames: ['CoveStack'],
  });
  assert.equal(priming.primed, true);
});

test('source-mix: vanilla lineage and plan-entry source count toward the quota', () => {
  const catalogue = [
    { id: 'vanilla-hero-html', family: 'hero', source: 'vanilla', lineage: 'vengeance',
      path: 'core/components-library/vanilla/hero.html',
      frameworks: { react: false, next: false, vue: false, svelte: false, astro: false, vanilla: true } },
    { id: 'vengeance-hero', family: 'hero', source: 'vengeance',
      path: 'core/components-library/vengeance/Hero.tsx',
      frameworks: { react: true, next: true, vue: false, svelte: false, astro: false, vanilla: false } },
    { id: 'sections-cta', family: 'cta', source: 'sections',
      path: 'core/components-library/sections/Cta.tsx',
      frameworks: { react: true, next: true, vue: false, svelte: false, astro: false, vanilla: true } },
    { id: 'twentyfirst-cta', family: 'cta', source: 'twentyfirst',
      path: 'core/components-library/twentyfirst/Cta.tsx',
      frameworks: { react: true, next: true, vue: false, svelte: false, astro: false, vanilla: false } },
    { id: 'shadcn-field', family: 'features', source: 'shadcn',
      path: 'core/components-library/shadcn/field.tsx',
      frameworks: { react: true, next: true, vue: false, svelte: false, astro: false, vanilla: false } },
  ];
  // html-css-js: the vanilla twin's vengeance lineage makes hero
  // coverable and counts; cta has no vanilla new-library coverage.
  const html = evaluateSourceMix({
    plan: [
      { catalogue_id: 'vanilla-hero-html', family: 'hero' },
      { catalogue_id: 'sections-cta', family: 'cta', source: 'skiper' },
      { catalogue_id: 'shadcn-field', family: 'features' },
    ],
    catalogue, resolvedStack: 'html-css-js',
  });
  assert.equal(html.coverable, 1);
  assert.equal(html.new_library, 1);
  assert.equal(html.share, 1);
  assert.equal(html.shadcn, 1);
  assert.deepEqual(html.failures, []);
  // A plan under 3 ids is exempt from the quota.
  const small = evaluateSourceMix({
    plan: [{ catalogue_id: 'sections-cta', family: 'cta' }],
    catalogue, resolvedStack: 'react-tailwind',
  });
  assert.equal(small.applies, false);
  assert.deepEqual(small.failures, []);
});

// Checker CLI harness: writes a brief + source tree + empty diversity
// history into a temp dir and runs the real script.
const CHECKER = join(dirname(fileURLToPath(import.meta.url)), 'check-component-plan.mjs');
function runChecker({ brief, files, history = [], args = [] }) {
  const dir = mkdtempSync(join(tmpdir(), 'check-component-plan-'));
  try {
    const briefPath = join(dir, 'design-brief.json');
    writeFileSync(briefPath, JSON.stringify(brief));
    const mem = join(dir, 'memory');
    mkdirSync(mem);
    writeFileSync(join(mem, 'generation-history.json'),
      JSON.stringify({ version: 1, cap: 25, builds: history }));
    writeFileSync(join(mem, 'diversity-state.json'), JSON.stringify({ diversityWindow: 3 }));
    const src = join(dir, 'src');
    for (const [rel, text] of Object.entries(files)) {
      const path = join(src, rel);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    }
    const res = spawnSync(process.execPath,
      [CHECKER, '--brief', briefPath, '--memory-dir', mem, ...args, src],
      { encoding: 'utf8', cwd: dir });
    const jsonEnd = res.stdout.indexOf('\nWARN ') >= 0 ? res.stdout.indexOf('\nWARN ')
      : res.stdout.indexOf('\nFAIL ') >= 0 ? res.stdout.indexOf('\nFAIL ')
      : res.stdout.indexOf('\ncheck-component-plan:');
    return {
      status: res.status,
      report: JSON.parse(res.stdout.slice(0, jsonEnd)),
      stdout: res.stdout,
      stderr: res.stderr,
    };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
const checkerBrief = (stack, plan, extra = {}) => ({
  project: 'checker-fixture',
  stack,
  stack_reason: 'fixture',
  concept: { id: 'workshop-bench', metaphor: 'bench', scene: 'bench layout' },
  component_plan: plan,
  ...extra,
});

test('checker react-tailwind: marker-only FAILs, real import PASSes', () => {
  const plan = [{ catalogue_id: 'vengeance-aurora-hero', family: 'hero', section: 'hero' }];
  const markerOnly = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files: { 'App.tsx': 'export const App = () => <section data-component="vengeance-aurora-hero" />;' },
  });
  assert.equal(markerOnly.status, 1);
  assert.ok(markerOnly.stdout.includes('has no import'), markerOnly.stdout);
  assert.ok(markerOnly.stdout.includes('marker alone is not evidence'));

  const imported = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files: {
      'App.tsx': "import { AuroraHero } from '@/components/library/vengeance/AuroraHero';\n" +
        'export const App = () => <AuroraHero data-component="vengeance-aurora-hero" />;',
    },
  });
  assert.equal(imported.status, 0, imported.stdout);
  assert.deepEqual(imported.report.imports.verified, ['vengeance-aurora-hero']);

  const dynamic = runChecker({
    brief: checkerBrief('not-specified', plan),
    files: {
      'App.tsx': "import { lazy } from 'react';\nconst AuroraHero = lazy(() => import('@/components/library/vengeance/AuroraHero'));\n" +
        'export const App = () => <AuroraHero data-component="vengeance-aurora-hero" />;',
    },
  });
  assert.equal(dynamic.status, 0, dynamic.stdout);
  assert.equal(dynamic.report.stack, 'not-specified');
  assert.equal(dynamic.report.resolvedStack, 'react-tailwind');
});

test('checker nextjs: import PASSes, interactive import in server file WARNs for use client', () => {
  const plan = [{ catalogue_id: 'vengeance-faq-accordion', family: 'faq', section: 'faq' }];
  const server = runChecker({
    brief: checkerBrief('nextjs', plan),
    files: {
      'app/page.tsx': "import { FaqAccordion } from '../../components/library/vengeance/FaqAccordion';\n" +
        'export default function Page() { return <FaqAccordion data-component="vengeance-faq-accordion" />; }',
    },
  });
  assert.equal(server.status, 0, server.stdout);
  assert.ok(server.stdout.includes("'use client'"), server.stdout);

  const client = runChecker({
    brief: checkerBrief('next', plan),
    files: {
      'app/page.tsx': "'use client';\nimport { FaqAccordion } from '../../components/library/vengeance/FaqAccordion';\n" +
        'export default function Page() { return <FaqAccordion data-component="vengeance-faq-accordion" />; }',
    },
  });
  assert.equal(client.status, 0, client.stdout);
  assert.equal(client.report.stack, 'nextjs');
  assert.ok(!client.stdout.includes('use client\' directive —'), client.stdout);
});

test('checker html-css-js: twin inclusion PASSes, missing twin and non-vanilla FAIL', () => {
  const plan = [{ catalogue_id: 'vanilla-booking-html', family: 'booking', section: 'booking' }];
  const included = runChecker({
    brief: checkerBrief('html-css-js', plan),
    files: {
      'index.html': '<section data-component="vanilla-booking-html">' +
        '<iframe src="twins/booking.html" title="booking"></iframe></section>' +
        '<script src="app.js"></script>',
    },
  });
  assert.equal(included.status, 0, included.stdout);

  const missing = runChecker({
    brief: checkerBrief('html', plan),
    files: {
      'index.html': '<section data-component="vanilla-booking-html">hand-rolled</section><script></script>',
    },
  });
  assert.equal(missing.status, 1);
  assert.equal(missing.report.stack, 'html-css-js');
  assert.ok(missing.stdout.includes('not included in the built tree'), missing.stdout);

  const noBehaviour = runChecker({
    brief: checkerBrief('html-css-js', plan),
    files: {
      'index.html': '<section data-component="vanilla-booking-html">' +
        '<iframe src="twins/booking.html" title="booking"></iframe></section>',
    },
  });
  assert.equal(noBehaviour.status, 1);
  assert.ok(noBehaviour.stdout.includes('data-behaviour'), noBehaviour.stdout);

  const nonVanilla = runChecker({
    brief: checkerBrief('html-css-js',
      [{ catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' }]),
    files: { 'index.html': '<section data-component="sections-cta-band"></section>' },
  });
  assert.equal(nonVanilla.status, 1);
  assert.ok(nonVanilla.stdout.includes('not a vanilla twin'), nonVanilla.stdout);

  const excepted = runChecker({
    brief: checkerBrief('html-css-js',
      [{ catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' }],
      { source_mix_exceptions: [{ rule: 'html-non-vanilla', reason: 'CTA is static markup copied by hand for this one-pager.' }] }),
    files: { 'index.html': '<section data-component="sections-cta-band"></section>' },
  });
  assert.equal(excepted.status, 0, excepted.stdout);
});

test('checker vue/svelte: adapter/port imports PASS, react file import FAILs', () => {
  const vuePlan = [{ catalogue_id: 'adapters-faq-accordion-section-vue', family: 'faq', section: 'faq' }];
  const vue = runChecker({
    brief: checkerBrief('vue', vuePlan),
    files: {
      'App.vue': "<script setup>\nimport FaqAccordionSection from './components/library/adapters/FaqAccordionSection.vue';\n</script>\n" +
        '<template><FaqAccordionSection data-component="adapters-faq-accordion-section-vue" /></template>',
    },
  });
  assert.equal(vue.status, 0, vue.stdout);

  const vueWrong = runChecker({
    brief: checkerBrief('vue', vuePlan),
    files: {
      'App.vue': "<script setup>\nimport FaqAccordionSection from './components/library/adapters/FaqAccordionSection.tsx';\n</script>\n" +
        '<template><div data-component="adapters-faq-accordion-section-vue" /></template>',
    },
  });
  assert.equal(vueWrong.status, 1);
  assert.ok(vueWrong.stdout.includes('.vue adapter/port'), vueWrong.stdout);

  const sveltePlan = [{ catalogue_id: 'adapters-faq-accordion-section-svelte', family: 'faq', section: 'faq' }];
  const svelte = runChecker({
    brief: checkerBrief('svelte', sveltePlan),
    files: {
      'App.svelte': "<script>\nimport FaqAccordionSection from './components/library/adapters/FaqAccordionSection.svelte';\n</script>\n" +
        '<FaqAccordionSection data-component="adapters-faq-accordion-section-svelte" />',
    },
  });
  assert.equal(svelte.status, 0, svelte.stdout);
});

test('checker astro: native .astro import and React island with client:* PASS, bare React import FAILs', () => {
  const nativePlan = [{ catalogue_id: 'adapters-faq-accordion-section-astro', family: 'faq', section: 'faq' }];
  const native = runChecker({
    brief: checkerBrief('astro', nativePlan),
    files: {
      'index.astro': "---\nimport FaqAccordionSection from '../components/library/adapters/FaqAccordionSection.astro';\n---\n" +
        '<FaqAccordionSection data-component="adapters-faq-accordion-section-astro" />',
    },
  });
  assert.equal(native.status, 0, native.stdout);

  const islandPlan = [{ catalogue_id: 'vengeance-faq-accordion', family: 'faq', section: 'faq' }];
  const island = runChecker({
    brief: checkerBrief('astro', islandPlan),
    files: {
      'index.astro': "---\nimport { FaqAccordion } from '../components/library/vengeance/FaqAccordion.tsx';\n---\n" +
        '<FaqAccordion client:load data-component="vengeance-faq-accordion" />',
    },
  });
  assert.equal(island.status, 0, island.stdout);

  const bare = runChecker({
    brief: checkerBrief('astro', islandPlan),
    files: {
      'index.astro': "---\nimport { FaqAccordion } from '../components/library/vengeance/FaqAccordion.tsx';\n---\n" +
        '<FaqAccordion data-component="vengeance-faq-accordion" />',
    },
  });
  assert.equal(bare.status, 1);
  assert.ok(bare.stdout.includes('client:*'), bare.stdout);
});

test('checker concept repeat: same project FAILs, different project WARNs', () => {
  const plan = [{ catalogue_id: 'vengeance-aurora-hero', family: 'hero', section: 'hero' }];
  const files = {
    'App.tsx': "import { AuroraHero } from './components/library/vengeance/AuroraHero';\n" +
      'export const App = () => <AuroraHero data-component="vengeance-aurora-hero" />;',
  };
  const same = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files,
    history: [{ project: 'checker-fixture', concept: 'workshop-bench' }],
  });
  assert.equal(same.status, 1);
  assert.ok(same.stdout.includes('concept-repeat'), same.stdout);

  const other = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files,
    history: [{ project: 'someone-else', conceptId: 'workshop-bench' }],
  });
  assert.equal(other.status, 0, other.stdout);
  assert.ok(other.stdout.includes('WARN concept-repeat'), other.stdout);
});

test('checker unreadable catalogue fails by default and under --strict (security)', () => {
  const plan = [{ catalogue_id: 'vengeance-aurora-hero', family: 'hero', section: 'hero' }];
  const files = { 'App.tsx': 'export const App = () => <section data-component="vengeance-aurora-hero" />;' };
  const relaxed = runChecker({
    brief: checkerBrief('react-tailwind', plan), files,
    args: ['--catalogue', '/nonexistent/catalogue.json'],
  });
  assert.equal(relaxed.status, 1, relaxed.stdout);
  assert.equal(relaxed.report.catalogueReadable, false);
  assert.ok(relaxed.stdout.includes('catalogue unreadable'), relaxed.stdout);
  const strict = runChecker({
    brief: checkerBrief('react-tailwind', plan), files,
    args: ['--catalogue', '/nonexistent/catalogue.json', '--strict'],
  });
  assert.equal(strict.status, 1);
});

test('learn-from-feedback records concept/stack only when supplied (backward compatible)', () => {
  const LEARN = join(dirname(fileURLToPath(import.meta.url)), 'learn-from-feedback.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'learn-feedback-'));
  try {
    const mem = join(dir, 'mem-store');
    const run = (extra) => spawnSync(process.execPath, [LEARN, '--record-build',
      '--memory-dir', mem, '--project', 'fixture', '--layout', 'L3',
      '--palette', 'rose', ...extra], { encoding: 'utf8', cwd: dir });
    assert.equal(run([]).status, 0);
    assert.equal(run(['--concept', 'Workshop Bench', '--stack', 'react']).status, 0);
    assert.equal(run(['--stack', 'angular']).status, 1);
    const hist = JSON.parse(readFileSync(join(mem, 'generation-history.json'), 'utf8'));
    assert.equal(hist.builds.length, 2);
    assert.ok(!('concept' in hist.builds[0]) && !('stack' in hist.builds[0]));
    assert.equal(hist.builds[1].concept, 'workshop-bench');
    assert.equal(hist.builds[1].conceptId, 'workshop-bench');
    assert.equal(hist.builds[1].stack, 'react-tailwind');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('verify.mjs parses with the v20.2 component-plan sections', () => {
  const verify = join(dirname(fileURLToPath(import.meta.url)), '..', 'verification', 'verify.mjs');
  const res = spawnSync(process.execPath, ['--check', verify], { encoding: 'utf8' });
  assert.equal(res.status, 0, res.stderr);
});

test('checker react-tailwind: synced-but-unused library barrel is not evidence', () => {
  const plan = [{ catalogue_id: 'vengeance-aurora-hero', family: 'hero', section: 'hero' }];
  const barrelOnly = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files: {
      'App.tsx': 'export const App = () => <section data-component="vengeance-aurora-hero" />;',
      'src/components/library/vengeance/index.ts':
        "export { AuroraHero } from './AuroraHero';",
      'src/components/library/vengeance/AuroraHero.tsx':
        'export const AuroraHero = () => null;',
    },
  });
  assert.equal(barrelOnly.status, 1, barrelOnly.stdout);
  assert.ok(barrelOnly.stdout.includes('has no import'), barrelOnly.stdout);

  const unusedImport = runChecker({
    brief: checkerBrief('react-tailwind', plan),
    files: {
      'App.tsx': "import { AuroraHero } from '@/components/library/vengeance/AuroraHero';\n" +
        'export const App = () => <section data-component="vengeance-aurora-hero" />;',
    },
  });
  assert.equal(unusedImport.status, 1, unusedImport.stdout);
});

test('expo stack: alias normalises, native marker scanned', () => {
  assert.equal(normaliseStack('expo').stack, 'expo');
  assert.equal(normaliseStack('react-native').stack, 'expo');
  assert.equal(normaliseStack('react-native-expo').resolved, 'expo');
  assert.deepEqual(
    markersFromHtml('<View testID="component:sections-cta-band" />'),
    ['sections-cta-band']);
});

test('checker expo: web import / marker-only FAIL, native port PASS', () => {
  const plan = [{ catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' }];
  const markerOnly = runChecker({
    brief: checkerBrief('expo', plan),
    files: {
      'app/index.tsx': 'export default function Home() { return <View testID="component:sections-cta-band" />; }',
    },
  });
  assert.equal(markerOnly.status, 1, markerOnly.stdout);
  assert.ok(markerOnly.stdout.includes('no native port'), markerOnly.stdout);

  const unusedPort = runChecker({
    brief: checkerBrief('expo', plan),
    files: {
      'app/index.tsx': 'export default function Home() { return <View testID="component:sections-cta-band" />; }',
      'components/native/CtaBand.tsx':
        '// catalogue-id: sections-cta-band\nexport const CtaBand = () => <View testID="component:sections-cta-band" />;',
    },
  });
  assert.equal(unusedPort.status, 1, unusedPort.stdout);
  assert.ok(unusedPort.stdout.includes('no screen imports'), unusedPort.stdout);

  const ported = runChecker({
    brief: checkerBrief('expo', plan),
    files: {
      'app/index.tsx':
        "import { CtaBand } from '../components/native/CtaBand';\n" +
        'export default function Home() { return <CtaBand />; }',
      'components/native/CtaBand.tsx':
        '// catalogue-id: sections-cta-band\nexport const CtaBand = () => <View testID="component:sections-cta-band" />;',
    },
  });
  assert.equal(ported.status, 0, ported.stdout);
});

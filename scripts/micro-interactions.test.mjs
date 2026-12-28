// micro-interactions.test.mjs — node:test suite for the micro-interaction
// DEFAULT LAYER (v20.8.0 B2): registry shape, classifier, tag-level lint
// scanner, and check-catalogue enforcement tiers.
// Run: node --test scripts/micro-interactions.test.mjs

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  MICRO_FAMILIES, classifyMicroInteraction, loadRegistry, validateRegistry,
} from './lib/micro-interactions.mjs'
import { scanMicroInteractions } from './check-micro-interactions.mjs'

const KIT = join(dirname(fileURLToPath(import.meta.url)), '..')
const { registry } = loadRegistry(KIT)
const catalogue = JSON.parse(readFileSync(join(KIT, 'core/components-library/catalogue.json'), 'utf8'))

test('registry is valid: 18 families, every phase/touch/reduced/Expo present', () => {
  assert.deepEqual(validateRegistry(registry), [])
  assert.equal(Object.keys(registry.families).length, 18)
  assert.deepEqual(Object.keys(registry.families).sort(), [...MICRO_FAMILIES].sort())
  for (const fam of Object.values(registry.families)) {
    assert.ok(fam.touch && fam.reduced_motion)
    assert.ok(fam.expo.reanimated && fam.expo.haptics && fam.expo.gesture)
  }
})

test('registry validator rejects layout animation, token drift, missing Expo', () => {
  const bad = structuredClone(registry)
  bad.families.button.press.properties = ['width']
  bad.families.tabs.state_change.duration_ms = 999
  delete bad.families.toast.expo.haptics
  delete bad.families.menu
  const errors = validateRegistry(bad)
  assert.ok(errors.some((e) => e.includes('layout property "width"')), errors.join('\n'))
  assert.ok(errors.some((e) => e.includes('duration_ms 999')), errors.join('\n'))
  assert.ok(errors.some((e) => e.includes('expo.haptics')), errors.join('\n'))
  assert.ok(errors.some((e) => e.includes('family "menu" missing')), errors.join('\n'))
})

test('classifier: name wins, content adds also, evidence is in-file only', () => {
  const toggle = classifyMicroInteraction(
    '<button role="switch" aria-checked={on} className="transition-transform active:scale-95">x</button>',
    { name: 'SquashStretchToggle', family: 'animation-transition' })
  assert.equal(toggle.spec, 'toggle-switch')
  assert.equal(toggle.evidence, 'transition')

  const dead = classifyMicroInteraction('<a href="/runs">Runs</a>', { name: 'RunsLink', family: 'nav' })
  assert.equal(dead.spec, 'nav')
  assert.equal(dead.evidence, 'none')

  const section = classifyMicroInteraction(
    '<div role="tablist"><button role="tab">A</button><input aria-label="q" className="transition-colors" /></div>',
    { name: 'SettingsPanel', family: 'features' })
  assert.equal(section.spec, 'tabs')
  assert.ok(section.also.includes('input'))

  assert.equal(classifyMicroInteraction('<p>Static prose, no controls.</p>', { name: 'Prose' }), null)
  const morph = classifyMicroInteraction('requestAnimationFrame(tick)', { name: 'NumberMorph', force: true })
  assert.equal(morph.spec, 'value-change')
  assert.equal(morph.evidence, 'transition')
})

test('classifier: shared vanilla CSS boilerplate does not fake a toggle', () => {
  const vanilla = `<style>.switch[aria-checked="true"]{background:var(--primary)}</style>
    <section><h2>Approvals</h2><button class="btn">Approve</button></section>`
  const m = classifyMicroInteraction(vanilla, { name: 'smoothui-ai-approval', family: 'cta' })
  assert.notEqual(m.spec, 'toggle-switch')
})

test('catalogue coverage: every interactive entry references a registry spec', () => {
  const interactive = catalogue.components.filter((c) => c.micro_interaction)
  assert.equal(interactive.length, catalogue.totals.micro_interactions.interactive)
  assert.ok(interactive.length > 900, `interactive=${interactive.length}`)
  for (const c of interactive) assert.ok(MICRO_FAMILIES.includes(c.micro_interaction.spec), c.id)
  const micro = catalogue.components.filter(
    (c) => c.source === 'micro-interactions' || c.lineage === 'micro-interactions')
  assert.equal(micro.length, 24)
  for (const c of micro) assert.equal(c.micro_interaction.evidence, 'transition', c.id)
  const noEvidence = interactive.filter((c) => c.micro_interaction.evidence === 'none')
  const baseline = JSON.parse(readFileSync(join(KIT, 'verification/catalogue-baseline.json'), 'utf8'))
  assert.deepEqual(noEvidence.map((c) => c.path).sort(), [...baseline.microInteraction].sort())
})

test('tag scanner flags dead controls, passes spec-carrying ones', () => {
  const dead = scanMicroInteractions('<button onClick={save}>Save</button><a href="/x">X</a>')
  assert.equal(dead.length, 2)
  assert.equal(scanMicroInteractions(
    '<button className="transition-transform active:scale-[0.98]">Save</button>').length, 0)
  assert.equal(scanMicroInteractions(
    '<button data-micro-interaction="button">Save</button>').length, 0)
  assert.equal(scanMicroInteractions('<Button onClick={save}>Save</Button>').length, 0)
  assert.equal(scanMicroInteractions(
    '<style>.btn{transition:transform 150ms}</style><button class="btn">Save</button>').length, 0)
  assert.equal(scanMicroInteractions(
    '<button data-micro-interaction="none" data-micro-reason="print-only static control, no state change">Save</button>').length, 0)
  assert.equal(scanMicroInteractions(
    '{/* lint-ui-allow-micro: print stylesheet has no interaction */}<button>Save</button>').length, 0)
  const clickDiv = scanMicroInteractions('<div onClick={open} className="cursor-pointer">Card</div>')
  assert.equal(clickDiv.length, 1)
})

function runChecker(extraArgs) {
  return spawnSync('node', [join(KIT, 'scripts/check-catalogue.mjs'), '--summary', ...extraArgs],
    { cwd: KIT, encoding: 'utf8' })
}

test('check-catalogue passes on the kit with micro coverage reported', () => {
  const r = runChecker([])
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.match(r.stdout, /micro-interactions \d+\/\d+ interactive entries with transition evidence/)
})

test('check-catalogue FAILs a micro entry stripped of its spec reference', () => {
  const dir = mkdtempSync(join(tmpdir(), 'micro-cat-'))
  const broken = structuredClone(catalogue)
  const entry = broken.components.find((c) => c.source === 'micro-interactions')
  delete entry.micro_interaction
  broken.totals.micro_interactions.interactive -= 1
  broken.totals.micro_interactions.with_evidence -= 1
  const path = join(dir, 'catalogue.json')
  writeFileSync(path, JSON.stringify(broken))
  const r = runChecker(['--catalogue', path])
  assert.equal(r.status, 1, r.stdout)
  assert.match(r.stdout, /no micro_interaction spec reference/)
})

test('check-catalogue FAILs a legacy evidence gap removed from the ratchet', () => {
  const dir = mkdtempSync(join(tmpdir(), 'micro-base-'))
  const baseline = JSON.parse(readFileSync(join(KIT, 'verification/catalogue-baseline.json'), 'utf8'))
  baseline.microInteraction = baseline.microInteraction.slice(1)
  const path = join(dir, 'baseline.json')
  writeFileSync(path, JSON.stringify(baseline))
  const r = runChecker(['--baseline', path])
  assert.equal(r.status, 1, r.stdout)
  assert.match(r.stdout, /micro-interaction: interactive entry .* no transition\/motion evidence/)
})

test('proof gallery data covers all families with live coverage numbers', () => {
  const proof = JSON.parse(readFileSync(
    join(KIT, 'examples/micro-interactions/proof-gallery.json'), 'utf8'))
  assert.equal(proof.examples.length, 18)
  assert.equal(proof.coverage.interactive_entries, catalogue.totals.micro_interactions.interactive)
  assert.equal(proof.coverage.with_transition_evidence, catalogue.totals.micro_interactions.with_evidence)
  for (const ex of proof.examples) {
    assert.ok(ex.before.description && ex.before.code && ex.after.code, ex.family)
    assert.ok(ex.after.touch && ex.after.reduced_motion && ex.after.expo.haptics, ex.family)
  }
})

// security-group-a.test.mjs — regression tests for the Group A hardening:
// lint never executes target code by default, verify/responsive-probes load
// Playwright/axe only from the kit tree, installer/scaffold refuse symlink
// components, scaffold validates the project name and never auto-installs,
// and the Playwright MCP configs pin an exact version.
// Run: node --test scripts/security-group-a.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import {
  mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync,
  symlinkSync, chmodSync, realpathSync, cpSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'))
// realpath: on macOS os.tmpdir() is reached through a symlink, which the
// installer (correctly, by design) refuses.
const tmp = () => mkdtempSync(join(realpathSync(tmpdir()), 'security-group-a-'))
const envFor = (base) => ({
  ...process.env,
  HOME: join(base, 'home'),
  UI_HARNESS_MEMORY_DIR: join(base, 'global-memory'),
  MUSE_SKILLS_DIR: join(base, 'muse-skills'),
})
const run = (cmd, args, opts = {}) =>
  spawnSync(cmd, args, { encoding: 'utf8', timeout: 120_000, ...opts })
const out = (r) => `${r.stdout || ''}\n${r.stderr || ''}`

function lintFixture() {
  const base = tmp()
  const target = join(base, 'target')
  mkdirSync(join(target, 'src'), { recursive: true })
  mkdirSync(join(target, 'node_modules', '.bin'), { recursive: true })
  mkdirSync(join(base, 'bin'), { recursive: true })
  writeFileSync(join(target, 'tsconfig.json'), '{}\n')
  writeFileSync(join(target, 'src', 'App.tsx'),
    'export const App = () => <div className="transition-colors">hi</div>\n')
  const tscMarker = join(base, 'tsc-ran')
  const tsc = join(target, 'node_modules', '.bin', 'tsc')
  writeFileSync(tsc, `#!/bin/sh\necho ran >> ${JSON.stringify(tscMarker)}\necho "error TS9999: marker tsc"\n`)
  chmodSync(tsc, 0o755)
  const bunMarker = join(base, 'bun-ran')
  const bun = join(base, 'bin', 'bun')
  writeFileSync(bun, `#!/bin/sh\necho "$@" >> ${JSON.stringify(bunMarker)}\n`)
  chmodSync(bun, 0o755)
  return { base, target, tscMarker, bunMarker }
}

test('lint does not execute target tsc or bun by default', () => {
  const { base, target, tscMarker, bunMarker } = lintFixture()
  const r = run('bash', [join(KIT, 'scripts/lint-ui.sh'), target], {
    cwd: target,
    env: { ...envFor(base), PATH: `${join(base, 'bin')}:${process.env.PATH}` },
  })
  assert.equal(existsSync(tscMarker), false, `target tsc must not run\n${out(r)}`)
  assert.equal(existsSync(bunMarker), false, `bun must not run (no bun x tsc)\n${out(r)}`)
  assert.match(out(r), /typecheck: skipped/)
})

test('lint --typecheck is the opt-in trusted path that runs target tsc', () => {
  const { base, target, tscMarker } = lintFixture()
  const r = run('bash', [join(KIT, 'scripts/lint-ui.sh'), target, '--typecheck'], {
    cwd: target, env: envFor(base),
  })
  assert.equal(existsSync(tscMarker), true, `opt-in --typecheck should run tsc\n${out(r)}`)
  assert.match(out(r), /typecheck: error TS9999/)
})

test('lint excerpts are capped and printf-format content stays literal', () => {
  const base = tmp()
  const file = join(base, 'Card.tsx')
  writeFileSync(file, `export const C = () => <div className="bg-red-500">%s%n ${'x'.repeat(2000)}</div>\n`)
  const r = run('bash', [join(KIT, 'scripts/lint-ui.sh'), file], { cwd: base, env: envFor(base) })
  assert.match(out(r), /raw-palette/)
  assert.ok(out(r).includes('%s%n'), 'format specifiers in target content must print literally')
  assert.ok(!out(r).includes('x'.repeat(500)), 'excerpt must be capped')
})

test('lint scans a file whose name starts with a dash (grep --)', () => {
  const base = tmp()
  writeFileSync(join(base, '-evil.tsx'), 'export const C = () => <div className="bg-red-500" />\n')
  const r = run('bash', [join(KIT, 'scripts/lint-ui.sh'), '-evil.tsx'], { cwd: base, env: envFor(base) })
  assert.match(out(r), /raw-palette/, out(r))
})

test('verify and responsive-probes do not load Playwright from the target', () => {
  const base = tmp()
  const target = join(base, 'target')
  const pw = join(target, 'node_modules', 'playwright')
  mkdirSync(pw, { recursive: true })
  const marker = join(base, 'playwright-loaded')
  writeFileSync(join(pw, 'package.json'), JSON.stringify({ name: 'playwright', version: '0.0.0', main: 'index.js' }))
  writeFileSync(join(pw, 'index.js'),
    `require('fs').writeFileSync(${JSON.stringify(marker)}, 'loaded'); module.exports = { chromium: { launch: async () => { throw new Error('marker browser') } } }\n`)
  for (const script of ['verification/verify.mjs', 'verification/responsive-probes.mjs']) {
    const r = run('node', [join(KIT, script), '--url', 'http://127.0.0.1:9'], { cwd: target, env: envFor(base) })
    assert.equal(existsSync(marker), false, `${script} must not load target Playwright\n${out(r)}`)
    assert.match(out(r), /kit dir/i, `${script} should explain kit-only resolution\n${out(r)}`)
  }
  // axe: kit vendor only, no target node_modules fallback in the source.
  const verifySrc = readFileSync(join(KIT, 'verification/verify.mjs'), 'utf8')
  assert.ok(!verifySrc.includes('node_modules/axe-core'), 'axe must not fall back to target node_modules')
  assert.match(verifySrc, /vendor', 'axe\.min\.js'/)
})

test('installer refuses a symlinked destination and writes nothing through it', () => {
  const base = tmp()
  const outside = join(base, 'outside')
  mkdirSync(outside, { recursive: true })
  writeFileSync(join(outside, 'AGENTS.md'), 'sentinel\n')
  const dest = join(base, 'dest')
  symlinkSync(outside, dest)
  const r = run('bash', [join(KIT, 'scripts/install-kit.sh'), '--dir', dest, '--agent', 'claude'],
    { env: envFor(base) })
  assert.notEqual(r.status, 0, out(r))
  assert.match(out(r), /refusing symlink/)
  assert.equal(readFileSync(join(outside, 'AGENTS.md'), 'utf8'), 'sentinel\n')
  assert.equal(existsSync(join(outside, '.agents')), false)
})

test('installer refuses a symlinked file inside the destination', () => {
  const base = tmp()
  const outsideFile = join(base, 'outside-agents.md')
  writeFileSync(outsideFile, 'sentinel\n')
  const dest = join(base, 'dest')
  mkdirSync(dest, { recursive: true })
  symlinkSync(outsideFile, join(dest, 'AGENTS.md'))
  const r = run('bash', [join(KIT, 'scripts/install-kit.sh'), '--dir', dest, '--agent', 'chat'],
    { env: envFor(base) })
  assert.notEqual(r.status, 0, out(r))
  assert.equal(readFileSync(outsideFile, 'utf8'), 'sentinel\n')
})

test('installer refuses a symlinked source file', () => {
  const base = tmp()
  const fakeKit = join(base, 'kit')
  mkdirSync(join(fakeKit, 'scripts'), { recursive: true })
  mkdirSync(join(fakeKit, 'core'), { recursive: true })
  cpSync(join(KIT, 'scripts/install-kit.sh'), join(fakeKit, 'scripts/install-kit.sh'))
  const outsideFile = join(base, 'outside-core.md')
  writeFileSync(outsideFile, 'sentinel\n')
  symlinkSync(outsideFile, join(fakeKit, 'core', 'AGENTS.md'))
  const dest = join(base, 'dest')
  const r = run('bash', [join(fakeKit, 'scripts/install-kit.sh'), '--dir', dest, '--agent', 'chat'],
    { env: envFor(base) })
  assert.notEqual(r.status, 0, out(r))
  assert.match(out(r), /refusing symlink/)
  assert.equal(readFileSync(outsideFile, 'utf8'), 'sentinel\n')
  assert.equal(existsSync(join(dest, 'AGENTS.md')), false)
})

test('scaffold rejects bad project names before writing anything', () => {
  const base = tmp()
  const bad = ['Bad Name', '../evil', '-x', 'UPPER', 'a;b', '@scope/pkg', 'a//b', 'node_modules', '']
  bad.forEach((name, i) => {
    const dir = join(base, `out-${i}`)
    const r = run('bash', [join(KIT, 'scripts/new-project.sh'),
      '--stack', 'html', '--dir', dir, '--name', name, '--agent', 'chat'], { env: envFor(base) })
    assert.notEqual(r.status, 0, `name ${JSON.stringify(name)} must be rejected\n${out(r)}`)
    assert.equal(existsSync(dir), false, `name ${JSON.stringify(name)} must not create the target`)
  })
})

test('scaffold sets the name via JSON parser and does not auto-install', { timeout: 600_000 }, () => {
  const base = tmp()
  const dir = join(base, 'app')
  // Fake bun: any invocation (auto-install) leaves a marker.
  mkdirSync(join(base, 'bin'), { recursive: true })
  const bunMarker = join(base, 'bun-ran')
  const bun = join(base, 'bin', 'bun')
  writeFileSync(bun, `#!/bin/sh\necho "$@" >> ${JSON.stringify(bunMarker)}\n`)
  chmodSync(bun, 0o755)
  const r = run('bash', [join(KIT, 'scripts/new-project.sh'),
    '--stack', 'react', '--dir', dir, '--name', 'good-app.1', '--agent', 'chat'], {
    env: { ...envFor(base), PATH: `${join(base, 'bin')}:${process.env.PATH}` },
    timeout: 590_000,
  })
  assert.equal(r.status, 0, out(r).slice(-3000))
  assert.equal(existsSync(bunMarker), false, 'scaffold must not run bun install by default')
  assert.equal(existsSync(join(dir, 'node_modules')), false)
  assert.match(out(r), /bun install --ignore-scripts/)
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'good-app.1')
  // JSON is edited with a parser, never sed.
  const src = readFileSync(join(KIT, 'scripts/new-project.sh'), 'utf8')
  assert.ok(!/sed -i/.test(src), 'new-project.sh must not sed-edit JSON')
  assert.match(src, /JSON\.parse/)
  assert.match(src, /--ignore-scripts/)
})

test('Playwright MCP configs pin an exact version', () => {
  for (const fn of ['configs/mcp.json', 'configs/cursor-mcp.json', 'configs/vscode-mcp.json']) {
    const text = readFileSync(join(KIT, fn), 'utf8')
    JSON.parse(text)
    assert.match(text, /@playwright\/mcp@0\.0\.56"/, fn)
    assert.ok(!text.includes('@playwright/mcp@latest'), fn)
  }
  const toml = readFileSync(join(KIT, 'configs/codex-config.toml'), 'utf8')
  assert.match(toml, /@playwright\/mcp@0\.0\.56"/)
  assert.ok(!toml.includes('@playwright/mcp@latest'))
})

test('PowerShell twins mirror the hardening (static check, untested on Windows)', () => {
  const lint = readFileSync(join(KIT, 'scripts/lint-ui.ps1'), 'utf8')
  assert.match(lint, /\[switch\]\$Typecheck/)
  assert.match(lint, /UNTESTED/)
  const install = readFileSync(join(KIT, 'scripts/install-kit.ps1'), 'utf8')
  assert.match(install, /ReparsePoint/)
  assert.match(install, /UNTESTED/)
  const scaffold = readFileSync(join(KIT, 'scripts/new-project.ps1'), 'utf8')
  assert.match(scaffold, /\[switch\]\$Install/)
  assert.match(scaffold, /bun install --ignore-scripts/)
  assert.match(scaffold, /ConvertFrom-Json/)
  assert.match(scaffold, /UNTESTED/)
  assert.ok(!/-replace "lovable-harness-app"/.test(scaffold), 'PS scaffold must not regex-edit JSON')
})

// Kit loading: read-only catalogue of blueprints, components, tokens.
// Everything is indexed at startup; ids are validated against the
// catalogue so path traversal is impossible by construction.
import { readFileSync, readdirSync, lstatSync, existsSync, realpathSync } from 'node:fs';
import { join, relative, extname, basename, resolve, sep } from 'node:path';
import { createHash } from 'node:crypto';

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// Kit-walk budgets + symlink containment (group C): the kit is read-only
// input, but a planted symlink or a pathological tree must not let the API
// read outside KIT_DIR or exhaust memory at startup. Symlinked entries are
// skipped (never followed); KIT_DIR itself may be a symlink/mount and is
// resolved once, then every read must stay inside the resolved root.
export const KIT_LIMITS = {
  maxFiles: 20000, maxTotalBytes: 256 * 1024 * 1024, maxFileBytes: 32 * 1024 * 1024,
  maxDepth: 24, maxDirEntries: 10000, maxRegistryEntries: 20000,
};
const insideRoot = (rootReal, p) => {
  const r = resolve(p);
  return r === rootReal || r.startsWith(rootReal + sep);
};
function walk(dir, rootReal, budget, out = [], depth = 0) {
  if (depth > KIT_LIMITS.maxDepth) throw new Error('kit tree exceeds depth budget');
  const names = readdirSync(dir).sort();
  if (names.length > KIT_LIMITS.maxDirEntries) throw new Error('kit directory exceeds entry budget');
  for (const name of names) {
    const p = join(dir, name);
    const st = lstatSync(p);
    if (st.isSymbolicLink()) { budget.skippedSymlinks++; continue; }
    if (!insideRoot(rootReal, p)) { budget.skippedSymlinks++; continue; }
    if (st.isDirectory()) walk(p, rootReal, budget, out, depth + 1);
    else if (st.isFile()) {
      budget.files++;
      budget.bytes += st.size;
      if (budget.files > KIT_LIMITS.maxFiles) throw new Error('kit tree exceeds file-count budget');
      if (budget.bytes > KIT_LIMITS.maxTotalBytes) throw new Error('kit tree exceeds total-bytes budget');
      if (st.size > KIT_LIMITS.maxFileBytes) throw new Error('kit file exceeds per-file budget');
      out.push(p);
    }
    // sockets/fifos/devices are ignored, never read
  }
  return out;
}
const newBudget = () => ({ files: 0, bytes: 0, skippedSymlinks: 0 });

export function loadKit(kitDir) {
  let rootReal;
  try { rootReal = realpathSync(kitDir); } catch { throw new Error('KIT_DIR does not exist or is not readable'); }
  if (!lstatSync(rootReal).isDirectory() || !existsSync(join(rootReal, 'core', 'blueprints'))) {
    throw new Error('KIT_DIR does not look like the Frontend UI Harness kit (core/blueprints missing)');
  }
  kitDir = rootReal;
  // Safe read: no symlinks, size-capped, contained in the resolved root.
  const safeRead = (rel, maxBytes) => {
    const p = join(kitDir, rel);
    const st = lstatSync(p);
    if (st.isSymbolicLink() || !st.isFile()) throw new Error(`${rel}: not a regular file`);
    if (st.size > maxBytes) throw new Error(`${rel}: exceeds ${maxBytes} byte cap`);
    if (!insideRoot(kitDir, realpathSync(p))) throw new Error(`${rel}: escapes KIT_DIR`);
    return readFileSync(p, 'utf8');
  };
  // Version: first "## [x.y.z]" in kit CHANGELOG.
  let kitVersion = 'unknown';
  try {
    const m = safeRead('CHANGELOG.md', 1024 * 1024).match(/^## \[(\d+\.\d+\.\d+)\]/m);
    if (m) kitVersion = m[1];
  } catch { /* keep unknown */ }

  // Kit SHA: hash over sorted (relpath, content-hash) of core/ + scripts/.
  const h = createHash('sha256');
  let fileCount = 0;
  const budget = newBudget();
  for (const sub of ['core', 'scripts']) {
    const base = join(kitDir, sub);
    if (!existsSync(base) || lstatSync(base).isSymbolicLink()) continue;
    for (const f of walk(base, kitDir, budget)) {
      h.update(relative(kitDir, f) + '\0' + sha256(readFileSync(f)) + '\n');
      fileCount++;
    }
  }
  const kitSha = h.digest('hex');

  // Blueprints: id = two-digit prefix, slug = filename without .md.
  const blueprints = new Map();
  for (const name of readdirSync(join(kitDir, 'core', 'blueprints')).sort()) {
    const m = name.match(/^(\d{2})-(.+)\.md$/);
    if (!m) continue;
    let text;
    try { text = safeRead(join('core', 'blueprints', name), 1024 * 1024); } catch { continue; }
    const title = (text.match(/^#\s+(.+)$/m) || [])[1] || m[2];
    blueprints.set(m[1], { id: m[1], slug: `${m[1]}-${m[2]}`, name: m[2], title, text, bytes: Buffer.byteLength(text) });
  }

  // Components: id = "<category>/<basename-no-ext>", from components-library.
  const components = new Map();
  const libDir = join(kitDir, 'core', 'components-library');
  if (existsSync(libDir) && !lstatSync(libDir).isSymbolicLink()) {
    for (const f of walk(libDir, kitDir, newBudget())) {
      const rel = relative(libDir, f).split('\\').join('/');
      const ext = extname(rel);
      if (!['.tsx', '.ts', '.jsx', '.js', '.html', '.css'].includes(ext)) continue;
      const id = rel.slice(0, -ext.length);
      const category = rel.split('/')[0];
      components.set(id, { id, category, name: basename(id), path: `core/components-library/${rel}`, ext, bytes: lstatSync(f).size, _file: f });
    }
  }
  let manifest = '';
  try { manifest = safeRead('core/components-manifest.md', 2 * 1024 * 1024); } catch { /* optional */ }

  // Tokens + themes.
  let tokens = null;
  try { tokens = JSON.parse(safeRead('core/tokens.json', 2 * 1024 * 1024)); } catch { /* optional */ }
  let tokensCss = '';
  try { tokensCss = safeRead('core/tokens.css', 2 * 1024 * 1024); } catch { /* optional */ }
  const themes = [];
  const themesDir = join(kitDir, 'core', 'themes');
  if (existsSync(themesDir)) {
    for (const name of readdirSync(themesDir).sort()) {
      if (!name.endsWith('.css')) continue;
      try { if (lstatSync(join(themesDir, name)).isSymbolicLink()) continue; } catch { continue; }
      themes.push({ name: name.replace(/\.css$/, ''), file: `core/themes/${name}` });
    }
  }

  // v20 catalogue + registries. Each degrades independently: a missing or
  // malformed file yields available:false + error, never a startup crash;
  // endpoints serving it return a structured 503 (see API.md).
  const loadRegistry = (rel, pick) => {
    try {
      const raw = JSON.parse(safeRead(rel, 16 * 1024 * 1024));
      const entries = pick(raw);
      if (!Array.isArray(entries)) throw new Error('expected an entries array');
      if (entries.length > KIT_LIMITS.maxRegistryEntries) throw new Error('entries exceed budget');
      return { available: true, error: null, raw, entries };
    } catch {
      // Generic error only: no filesystem paths or parser detail to clients.
      return { available: false, error: `${rel} unavailable in mounted kit`, raw: null, entries: [] };
    }
  };
  const countBy = (entries, key) => {
    const out = {};
    for (const e of entries) { const k = e?.[key]; if (typeof k === 'string' && k) out[k] = (out[k] || 0) + 1; }
    return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  };

  const catReg = loadRegistry('core/components-library/catalogue.json', r => r.components);
  const seenCatIds = new Set();
  const catalogueEntries = catReg.entries.filter(e => {
    if (!e || typeof e.id !== 'string' || e.id.length > 256 || seenCatIds.has(e.id)) return false;
    seenCatIds.add(e.id);
    return true;
  });
  const catalogue = {
    available: catReg.available && catalogueEntries.length > 0,
    error: catReg.error || (catalogueEntries.length ? null : 'core/components-library/catalogue.json: no components with ids'),
    kitVersion: catReg.raw?.kit_version ?? null,
    total: catalogueEntries.length,
    families: countBy(catalogueEntries, 'family'),
    sources: countBy(catalogueEntries, 'source'),
    routes: countBy(catalogueEntries, 'route'),
    entries: catalogueEntries,
    byId: new Map(catalogueEntries.map(e => [e.id, e])),
  };

  const themeReg = loadRegistry('core/business-themes.json', r => r.themes);
  const businessThemes = {
    available: themeReg.available, error: themeReg.error, raw: themeReg.raw,
    entries: themeReg.entries.filter(e => e && typeof e.id === 'string'),
  };
  businessThemes.byId = new Map();
  for (const t of businessThemes.entries) {
    businessThemes.byId.set(t.id, t);
    for (const a of Array.isArray(t.aliases) ? t.aliases : []) if (!businessThemes.byId.has(a)) businessThemes.byId.set(a, t);
  }

  const pairingReg = loadRegistry('core/font-pairings.json', r => r.pairings);
  const fontPairings = {
    available: pairingReg.available, error: pairingReg.error, raw: pairingReg.raw,
    entries: pairingReg.entries.filter(e => e && typeof e.id === 'string'),
  };
  fontPairings.byId = new Map(fontPairings.entries.map(e => [e.id, e]));

  // v20.6 palette characters (11 classes): same degrade-independently rule.
  const characterReg = loadRegistry('core/palette-characters.json', r => r.characters);
  const paletteCharacters = {
    available: characterReg.available, error: characterReg.error, raw: characterReg.raw,
    entries: characterReg.entries.filter(e => e && typeof e.id === 'string'),
    curatedPalettes: Array.isArray(characterReg.raw?.curatedPalettes) ? Object.fromEntries(characterReg.raw.curatedPalettes.map((p) => [p.id, p])) : (characterReg.raw?.curatedPalettes || {}),
  };
  paletteCharacters.byId = new Map(paletteCharacters.entries.map(e => [e.id, e]));

  const catalogueHash = sha256(Buffer.from(
    [...blueprints.keys()].join(',') + '|' + [...components.keys()].sort().join(',') + '|' + themes.map(t => t.name).join(',')
    + '|' + catalogueEntries.map(e => e.id).join(',')
  ));

  // Verify tooling status: kit ships verification/verify.mjs + vendored axe,
  // but both need Playwright/Chromium + a DOM. This service is stdlib-only,
  // so axe is reported incomplete, never as pass (documented divergence).
  const axeVendored = existsSync(join(kitDir, 'verification', 'vendor', 'axe.min.js'));
  const verifyScript = existsSync(join(kitDir, 'verification', 'verify.mjs'));

  return {
    dir: kitDir, kitVersion, kitSha, fileCount, catalogueHash,
    blueprints, components, manifest, tokens, tokensCss, themes,
    catalogue, businessThemes, fontPairings, paletteCharacters,
    tooling: { verify_script_present: verifyScript, axe_vendored: axeVendored, axe_runnable: false, axe_reason: 'vendored axe needs a browser DOM (Playwright/Chromium); stdlib-only service reports axe as incomplete, never pass' },
    skippedSymlinks: budget.skippedSymlinks,
    componentSource(id) {
      const c = components.get(id);
      if (!c) return null;
      // Re-validate at read time (file could have been swapped since index).
      const st = lstatSync(c._file);
      if (st.isSymbolicLink() || !st.isFile() || st.size > 2 * 1024 * 1024) return null;
      if (!insideRoot(kitDir, realpathSync(c._file))) return null;
      return readFileSync(c._file, 'utf8');
    },
  };
}

// Routing table transcribed from kit core/blueprints/ROUTER.md
// (Intent-to-Blueprint Routing Table). Deterministic keyword scoring:
// 00 baseline always, 1 page (01-12), 1-3 component/opt-in slots
// (13-32 plus trigger-gated 34/35/37); contracts 33/36 beside the cap
// in a separate field (v20.5).
export const PAGE_ROUTES = [
  { keywords: ['dashboard', 'analytics', 'ops', 'admin home', 'metrics', 'overview', 'saas'], page: '01', components: ['14', '15', '16', '24'] },
  { keywords: ['incident', 'war room', 'sre', 'replay', 'on-call', 'oncall'], page: '02', components: ['13', '17', '30', '31'] },
  { keywords: ['landing', 'marketing', 'homepage', 'product site', 'local business', 'bakery', 'restaurant', 'clinic', 'salon', 'tea stall', 'tea', 'flower', 'florist', 'repair', 'shop front'], page: '03', components: ['24', '26', '27'] },
  { keywords: ['pricing', 'plans', 'billing', 'subscription', 'invoice'], page: '04', components: ['15', '18', '25'] },
  { keywords: ['login', 'sign up', 'signup', 'auth', 'onboarding', 'wizard', 'get started', 'register'], page: '05', components: ['18', '19', '25'] },
  { keywords: ['settings', 'preferences', 'workspace admin', 'account', 'security settings'], page: '06', components: ['13', '18', '21', '22'] },
  { keywords: ['inbox', 'crm', 'list-detail', 'master-detail', 'support queue', 'leads'], page: '07', components: ['15', '17', '20'] },
  { keywords: ['ai chat', 'chatbot', 'copilot', 'agent playground', 'assistant'], page: '08', components: ['14', '23', '27'] },
  { keywords: ['kanban', 'board', 'issue tracker', 'project tracker', 'tasks'], page: '09', components: ['15', '19', '25'] },
  { keywords: ['docs', 'documentation', 'changelog', 'blog', 'legal', 'privacy', 'terms'], page: '10', components: ['14', '23', '26'] },
  { keywords: ['ecommerce', 'e-commerce', 'store', 'catalog', 'marketplace', 'product page', 'cart', 'checkout'], page: '11', components: ['15', '19', '22', '25'] },
  { keywords: ['portfolio', 'profile', 'personal site', 'showcase'], page: '12', components: ['24', '26', '30'] },
];
export const COMPONENT_ROUTES = [
  // v20.5 opt-in blueprints (inside the 1-3 cap, trigger-gated only).
  // Listed first so an explicit 34/35/37 intent wins a cap slot over
  // generic motion/theme rows; keywords are narrow so they do not steal
  // Blueprint 27's plain animation/motion intent.
  { keywords: ['gsap', 'scrolltrigger', 'scroll-trigger', 'scrub', 'kinetic type', 'kinetic typography', 'pinned scroll', 'pinned stage', 'scroll choreography', 'motion choreography'], components: ['34'], opt_in: true },
  { keywords: ['r3f', 'react three fiber', 'three.js', 'webgl', 'real 3d', '3d scene', '3d model', '3d canvas', '3d hero', '3d product'], components: ['35'], opt_in: true },
  { keywords: ['spline', 'distilled scene', 'distilled 3d', 'scene_3d'], components: ['37'], opt_in: true },
  { keywords: ['dropdown', 'select', 'combobox', 'picker', 'menu'], components: ['13', '25'] },
  { keywords: ['command palette', 'global search', 'quick actions'], components: ['14'] },
  { keywords: ['table', 'data grid', 'filters', 'export'], components: ['15', '24'] },
  { keywords: ['chart', 'graph', 'kpi', 'sparkline'], components: ['16', '24'] },
  { keywords: ['timeline', 'activity feed', 'audit log', 'event stream'], components: ['17', '30'] },
  { keywords: ['form', 'validation', 'stepper', 'multi-step'], components: ['18', '13'] },
  { keywords: ['modal', 'dialog', 'drawer', 'bottom sheet', 'confirm'], components: ['19', '25'] },
  { keywords: ['sidebar', 'header', 'navigation', 'app shell', 'layout'], components: ['20', '14'] },
  { keywords: ['toast', 'notification', 'alert', 'banner'], components: ['21'] },
  { keywords: ['upload', 'dropzone', 'file picker', 'attachments'], components: ['22', '25'] },
  { keywords: ['code', 'logs', 'terminal', 'diff', 'snippet'], components: ['23', '17'] },
  { keywords: ['loading', 'skeleton', 'empty state', 'error page', '404'], components: ['25', '19'] },
  { keywords: ['theme', 'dark mode', 'palette', 'branding', 'colors', 'colours'], components: ['26'] },
  { keywords: ['animation', 'motion', 'transitions'], components: ['27', '28'] },
  { keywords: ['mobile', 'responsive', 'pwa', 'touch'], components: ['28', '19'] },
  { keywords: ['calendar', 'date picker', 'scheduling', 'booking', 'time slots', 'appointment'], components: ['29', '13', '18'] },
  { keywords: ['presence', 'avatars', 'collaborators', 'who is online'], components: ['30', '21'] },
  { keywords: ['approval', 'review pipeline', 'deploy gate', 'verify gate'], components: ['31', '18', '21'] },
  { keywords: ['redesign', 'fix this ui', 'polish', 'glow-up', 'make it look better'], components: ['32', '26', '25'] },
];

// v20.5 contracts beside the cap: 33 (editor/agent hygiene) and 36
// (generated AI_RULES digest) never consume a component slot and are
// returned in the separate `contracts` field, not active_blueprints.
export const CONTRACT_BLUEPRINTS = ['33', '36'];
export const COMPONENT_CAP = 3;

export function routeBlueprints(kit, { business_type = '', screen = '', style_hint = '' } = {}) {
  const cap = (v) => (typeof v === 'string' ? v.slice(0, 1000) : '');
  const hay = `${cap(business_type)} ${cap(screen)} ${cap(style_hint)}`.toLowerCase();
  const score = (row) => row.keywords.reduce((n, k) => n + (hay.includes(k) ? k.length : 0), 0);
  const pageRanked = PAGE_ROUTES.map(r => ({ r, s: score(r) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  const reasons = ['00 visual-craft-baseline always applies (ROUTER.md Default-Unless-Overridden Law)'];
  let page = null, runnerUp = null;
  if (pageRanked.length) {
    page = pageRanked[0].r;
    runnerUp = pageRanked[1]?.r.page ?? null;
    reasons.push(`page blueprint ${page.page} matched screen/business keywords (${page.keywords.filter(k => hay.includes(k)).join(', ')})`);
  } else {
    reasons.push('no page archetype matched; baseline + component rows only — name the screen for a page blueprint');
  }
  // Component slots cap at 3 (13-32 plus opt-in 34/35/37). Explicitly
  // matched component/opt-in rows claim slots first (in table order,
  // opt-ins first); the page row's default components fill what remains.
  const components = [];
  const claim = (id, why) => {
    if (components.includes(id)) return;
    if (components.length >= COMPONENT_CAP) { reasons.push(`component blueprint ${id} dropped by the 1-3 cap (${why})`); return; }
    components.push(id); reasons.push(why);
  };
  for (const row of COMPONENT_ROUTES) {
    if (score(row) > 0) {
      for (const c of row.components)
        claim(c, `${row.opt_in ? 'opt-in ' : ''}component blueprint ${c} matched ${row.opt_in ? 'trigger' : 'widget'} keywords (${row.keywords.filter(k => hay.includes(k)).join(', ')})`);
    }
  }
  if (page) for (const c of page.components) claim(c, `component blueprint ${c} from ROUTER.md page row ${page.page}`);
  reasons.push('contracts 33, 36 beside the cap (separate contracts field; never displace a component slot)');
  const describe = (id) => {
    const b = kit.blueprints.get(id);
    return { id, slug: b?.slug ?? id, title: b?.title ?? id, ref: `/v1/blueprints/${id}`, bytes: b?.bytes ?? 0 };
  };
  return {
    active_blueprints: ['00', ...(page ? [page.page] : []), ...components].map(describe),
    contracts: CONTRACT_BLUEPRINTS.map(describe),
    routing_reason: reasons.join('; '),
    runner_up_page: runnerUp,
  };
}

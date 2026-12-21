// lib/component-plan.mjs — v20.2 component-plan enforcement (shared logic).
// The brief's component_plan maps sections -> catalogue component ids.
// Built markup carries data-component="<catalogue-id>" on each assembled
// section/component root. This module is the single source of truth for
// plan-vs-built evaluation, used by verification/verify.mjs (rendered DOM
// markers + source scan), scripts/check-component-plan.mjs (static scan)
// and scripts/enhance-brief.mjs (stack / concept / source-mix validation).
//
// Gate law (v20.1, kept):
//   - planned id with no built marker        -> FAIL (missing)
//   - built marker not in the plan           -> WARN (extra, reported)
//   - component overlap vs a recent build    -> measured ratio
//       > 0.5  WARN (diversity baton threshold, same as enhance-brief)
//       > 0.8  FAIL (near-identical component set inside the window)
//   Overlap = |built ∩ recent| / |built| (unique ids). Recent entries may
//   carry componentPlan (ids), componentIds, or components arrays.
//
// Gate law (v20.2, added):
//   - Stack picker values are exactly: not-specified | html-css-js |
//     react-tailwind | nextjs | vue | astro | svelte | expo. Legacy aliases
//     react -> react-tailwind, next -> nextjs, html -> html-css-js,
//     react-native / react-native-expo -> expo are
//     accepted and normalised. "not-specified" (and a missing stack)
//     resolves to the react-tailwind front-end default.
//   - A marker alone is no longer evidence. For react-tailwind / nextjs /
//     vue / svelte / astro each planned id must resolve to an ACTUAL
//     import in the scanned source (see importEvidence for per-stack
//     rules); marker-only = FAIL. For html-css-js each planned vanilla
//     id must show twin inclusion (twin filename referenced or copied
//     into the target tree) + marker + behaviour script when the twin
//     source carries one. A planned non-vanilla id on html-css-js FAILs
//     unless an exception with a reason is recorded.
//   - Source-mix quota (plan >= 3 ids): >= 40% of the coverable planned
//     ids must come from vengeance | skiper | twentyfirst | watermelon | motion | scrolltide | threeui | smoothui (or vanilla
//     ports whose lineage/derived_from names one of those, or a plan
//     entry whose source field names one). "Coverable" = the planned
//     family has at least one such component available for the resolved
//     stack in the catalogue (frameworks availability); uncoverable
//     families are excluded from the denominator and auto-recorded as
//     exceptions with a reason in the audit — never silent. If the plan
//     includes an interactive family (nav, faq, pricing, booking, cta,
//     menu, comparison) at least one planned id must be source=shadcn
//     (auto-exception, recorded, when no shadcn component is available
//     for the stack). Manual exceptions live in
//     brief.source_mix_exceptions=[{rule, reason}]; an exception without
//     a reason FAILs.
//   - Concept anti-repetition: same project + same concept id inside the
//     diversity window = FAIL; a different project reusing the concept
//     inside the window = WARN. History entries may carry
//     concept / conceptId / project.

export const STACKS = [
  'not-specified', 'html-css-js', 'react-tailwind', 'nextjs', 'vue', 'astro', 'svelte', 'expo',
];
export const STACK_ALIASES = {
  react: 'react-tailwind',
  next: 'nextjs',
  html: 'html-css-js',
  'react-native': 'expo',
  'react-native-expo': 'expo',
};
export const DEFAULT_STACK = 'react-tailwind';
// Catalogue `frameworks` key per resolved stack.
export const STACK_FRAMEWORK = {
  'html-css-js': 'vanilla',
  'react-tailwind': 'react',
  nextjs: 'next',
  vue: 'vue',
  astro: 'astro',
  svelte: 'svelte',
  // Catalogue has no native route (web != native): frameworks.expo is
  // absent/false for every entry, so quota families are uncoverable on
  // expo and auto-excepted with reasons; planned ids are clean-room
  // native ports (see importEvidence expo branch + stack 09 docs).
  expo: 'expo',
};
// v20.3: curated licence-checked sources count toward the quota.
// canvasui + unlumen deliberately excluded (Commons Clause / contradictory
// licence page banning kit redistribution: distilled generic patterns only,
// never quota evidence).
export const NEW_LIBRARY_SOURCES = ['vengeance', 'skiper', 'twentyfirst', 'watermelon', 'motion', 'scrolltide', 'threeui', 'smoothui'];
// v20.6: cta alone no longer forces a shadcn primitive (a CTA button is not
// an interactive family needing one); shadcn is required only when a
// genuinely interactive family is planned, and the primitive must match
// that family's job (no kbd-as-FAQ plan pollution).
export const INTERACTIVE_FAMILIES = ['nav', 'faq', 'pricing', 'booking', 'menu', 'comparison'];
export const SHADCN_PRIMITIVE_JOBS = {
  'shadcn-kbd': ['nav', 'menu'], 'shadcn-toaster': ['booking', 'pricing'],
  'shadcn-combobox': ['nav', 'menu', 'comparison'], 'shadcn-data-table': ['comparison', 'pricing'],
  'shadcn-date-picker': ['booking'], 'shadcn-command': ['nav', 'menu'],
};
export const SOURCE_MIX_MIN_SHARE = 0.4;
export const SOURCE_MIX_MIN_PLAN = 3;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const lower = (v) => String(v ?? '').trim().toLowerCase();
const uniq = (arr) => [...new Set(arr)];

export function slugify(value) {
  return lower(value)
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Normalise a raw stack value (brief.stack, falling back to the legacy
// brief.request.stack). Returns the canonical picker value, the resolved
// build stack ("not-specified" / missing -> react-tailwind), and whether
// the raw value was a legacy alias or outright invalid.
export function normaliseStack(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return { stack: 'not-specified', resolved: DEFAULT_STACK, aliasFrom: null, missing: true, valid: true, raw: raw ?? null };
  }
  const value = lower(raw);
  if (STACKS.includes(value)) {
    return {
      stack: value,
      resolved: value === 'not-specified' ? DEFAULT_STACK : value,
      aliasFrom: null, missing: false, valid: true, raw,
    };
  }
  if (STACK_ALIASES[value]) {
    const stack = STACK_ALIASES[value];
    return { stack, resolved: stack, aliasFrom: value, missing: false, valid: true, raw };
  }
  return { stack: null, resolved: null, aliasFrom: null, missing: false, valid: false, raw };
}

export function stackFromBrief(brief) {
  const req = isObj(brief?.request) ? brief.request : {};
  const primary = normaliseStack(brief?.stack);
  const legacy = normaliseStack(req.stack);
  const chosen = !primary.missing ? primary : legacy;
  const reasonRaw = brief?.stack_reason ?? req.stack_reason ?? null;
  return {
    ...chosen,
    stack_reason: typeof reasonRaw === 'string' && reasonRaw.trim() ? reasonRaw.trim() : null,
    stack_reason_raw: reasonRaw,
    mismatch: !primary.missing && !legacy.missing && primary.valid && legacy.valid &&
      primary.stack !== legacy.stack
      ? { brief_stack: primary.stack, request_stack: legacy.stack }
      : null,
  };
}

// brief.concept is {id, metaphor, scene}; a plain string is accepted and
// normalised to id = slug(string), metaphor = the string.
export function normaliseConcept(raw) {
  if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) return null;
  if (typeof raw === 'string') {
    return { id: slugify(raw), metaphor: raw.trim(), scene: null, plain_string: true };
  }
  if (!isObj(raw)) return { id: null, metaphor: null, scene: null, invalid: true };
  const metaphor = typeof raw.metaphor === 'string' && raw.metaphor.trim() ? raw.metaphor.trim() : null;
  const scene = typeof raw.scene === 'string' && raw.scene.trim() ? raw.scene.trim() : null;
  const id = slugify(raw.id ?? raw.conceptId ?? metaphor ?? '');
  return { id: id || null, metaphor, scene, plain_string: false };
}

export function conceptFromBrief(brief) {
  return normaliseConcept(brief?.concept ?? brief?.concept_id ?? brief?.conceptId ?? null);
}

// History entries may carry concept (string id or {id,...}), conceptId,
// or concept_id.
export function conceptIdOf(entry) {
  if (!entry) return null;
  const raw = entry.conceptId ?? entry.concept_id ?? entry.concept ?? null;
  if (raw === null || raw === undefined) return null;
  const id = isObj(raw) ? (raw.id ?? raw.conceptId) : raw;
  return id ? slugify(id) : null;
}

export function evaluateConceptRepeat({ concept = null, project = null, recentBuilds = [] } = {}) {
  const conceptId = concept ? (typeof concept === 'string' ? slugify(concept) : concept.id) : null;
  if (!conceptId) {
    return { status: 'no_concept', concept_id: null, project: project ?? null, matches: [], failures: [], warnings: [] };
  }
  const matches = [];
  for (const entry of recentBuilds || []) {
    if (conceptIdOf(entry) !== conceptId) continue;
    const entryProject = entry.project ?? null;
    matches.push({
      project: entryProject,
      same_project: Boolean(project && entryProject &&
        slugify(entryProject) === slugify(project)),
    });
  }
  const failures = [];
  const warnings = [];
  const same = matches.find((m) => m.same_project);
  const other = matches.find((m) => !m.same_project);
  if (same) {
    failures.push('concept-repeat: concept "' + conceptId + '" already used by project "' +
      same.project + '" inside the diversity window — pick a different concept for this project');
  } else if (other) {
    warnings.push('concept-repeat: concept "' + conceptId + '" was used by recent build "' +
      (other.project || 'unknown') + '" inside the diversity window — consider a different concept');
  }
  return {
    status: failures.length ? 'fail' : warnings.length ? 'warn' : 'pass',
    concept_id: conceptId,
    project: project ?? null,
    matches,
    failures,
    warnings,
  };
}

const NAME_STOPWORDS = new Set(['the', 'and', 'for', 'with', 'from', 'your', 'our', 'app', 'web', 'site', 'website', 'studio', 'labs', 'lab', 'technologies', 'technology', 'solutions', 'digital', 'online', 'group', 'company', 'inc', 'ltd', 'llc', 'co']);

// Name-priming heuristic: the concept id / metaphor must not simply be
// derived from a project-name token (e.g. project "CoveStack" -> concept
// "cove-descent"). Checked on tokens and on squashed forms.
export function conceptNamePriming({ concept = null, projectNames = [] } = {}) {
  if (!concept?.id) return { primed: false, tokens: [], note: null };
  const conceptTokens = new Set([
    ...concept.id.split('-').filter(Boolean),
    ...lower(concept.metaphor || '').split(/[^a-z0-9]+/).filter(Boolean),
  ]);
  const conceptSquashed = concept.id.replace(/-/g, '');
  const hits = [];
  for (const name of projectNames || []) {
    if (!name || typeof name !== 'string') continue;
    const tokens = lower(name).split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !NAME_STOPWORDS.has(t));
    for (const token of tokens) {
      if (conceptTokens.has(token)) hits.push(token);
      else if (token.length >= 4 && conceptSquashed.includes(token)) hits.push(token);
      else if (conceptSquashed.length >= 4 && token.includes(conceptSquashed)) hits.push(token);
    }
    // CamelCase squashed project name containing a concept token.
    const squashed = lower(name).replace(/[^a-z0-9]/g, '');
    for (const token of conceptTokens) {
      if (token.length >= 4 && squashed.includes(token) && !hits.includes(token)) hits.push(token);
    }
  }
  const tokens = uniq(hits);
  return {
    primed: tokens.length > 0,
    tokens,
    note: tokens.length
      ? 'concept id/metaphor derives from project-name token(s): ' + tokens.join(', ') +
        ' — the concept may be name-primed rather than chosen for the surface; re-derive it from the user task'
      : null,
  };
}

export function planEntriesFromBrief(brief) {
  const raw = brief && (brief.component_plan || brief.componentPlan || brief.components);
  if (!Array.isArray(raw)) return [];
  return raw.map((x) => {
    if (typeof x === 'string') return { catalogue_id: x };
    if (!isObj(x)) return null;
    const id = x.catalogue_id || x.catalogueId || x.id || x.component;
    if (!id) return null;
    return { ...x, catalogue_id: id };
  }).filter(Boolean);
}

export function planIdsFromBrief(brief) {
  return planEntriesFromBrief(brief).map((e) => e.catalogue_id);
}

export function markersFromHtml(html) {
  const ids = [];
  const re = /data-component\s*=\s*(?:"([^"]+)"|'([^']+)'|\{?\s*["'`]([^"'`]+)["'`]\s*\}?)/g;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const id = (m[1] || m[2] || m[3] || '').trim();
    if (id) ids.push(id);
  }
  // Native marker (expo): testID="component:<catalogue-id>" on the port root.
  const nativeRe = /testID\s*=\s*(?:"component:([^"]+)"|'component:([^']+)'|\{\s*["'`]component:([^"'`]+)["'`]\s*\})/g;
  while ((m = nativeRe.exec(String(html || ''))) !== null) {
    const id = (m[1] || m[2] || m[3] || '').trim();
    if (id) ids.push(id);
  }
  return ids;
}

export function recentComponentIds(entry) {
  const raw = entry && (entry.componentPlan || entry.componentIds || entry.components || entry.builtComponents);
  if (!Array.isArray(raw)) return [];
  return uniq(raw.map((x) => (typeof x === 'string' ? x : x && (x.catalogue_id || x.catalogueId || x.id)) || null).filter(Boolean));
}

// ---------- catalogue helpers ----------
export function catalogueMap(catalogue) {
  if (!catalogue) return new Map();
  if (catalogue instanceof Map) return catalogue;
  const list = Array.isArray(catalogue) ? catalogue : catalogue.components;
  const map = new Map();
  for (const c of list || []) if (c?.id) map.set(c.id, c);
  return map;
}

function lineageSources(...holders) {
  const out = [];
  const add = (v) => {
    if (!v) return;
    if (typeof v === 'string') out.push(lower(v));
    else if (Array.isArray(v)) v.forEach(add);
    else if (isObj(v)) add(v.source ?? v.id ?? v.from ?? null);
  };
  for (const h of holders) {
    if (!isObj(h)) continue;
    add(h.lineage);
    add(h.derived_from);
    add(h.derivedFrom);
  }
  return out;
}

// Effective source of a planned entry: the plan entry's own source field
// wins (contract), else the catalogue entry's source; lineage /
// derived_from on either may name the originating library.
export function entrySources(entry, comp) {
  const sources = [];
  if (entry?.source) sources.push(lower(entry.source));
  if (comp?.source) sources.push(lower(comp.source));
  sources.push(...lineageSources(comp, entry));
  return uniq(sources.filter(Boolean));
}

const isNewLibrary = (entry, comp) =>
  entrySources(entry, comp).some((s) => NEW_LIBRARY_SOURCES.includes(s));
const isShadcn = (entry, comp) => entrySources(entry, comp).includes('shadcn');

function exceptionRuleKind(rule) {
  const r = lower(rule);
  if (!r) return null;
  if (r.includes('shadcn')) return 'shadcn';
  if (r.includes('html') || r.includes('vanilla') || r.includes('non-vanilla')) return 'html-non-vanilla';
  if (r === 'all' || r.includes('quota') || r.includes('source') || r.includes('mix') ||
      r.includes('new-library') || r.includes('new_library') || r.includes('library') || r.includes('40')) {
    return 'quota';
  }
  return 'unknown';
}

// Source-mix quota evaluation. Pure: caller supplies the plan entries,
// the catalogue (Map | array | {components}), the resolved stack and the
// brief's manual exceptions. `catalogueReadable: false` downgrades the
// quota to a warning (strict mode in the validator turns that into a
// FAIL) instead of failing on unverifiable data.
export function evaluateSourceMix({
  plan = [], catalogue = null, resolvedStack = DEFAULT_STACK,
  exceptions = [], catalogueReadable = true, surface = null, composition = null,
} = {}) {
  const failures = [];
  const warnings = [];
  const map = catalogueMap(catalogue);
  const frameworkKey = STACK_FRAMEWORK[resolvedStack] || 'react';

  const manual = [];
  const waived = new Set();
  for (const ex of Array.isArray(exceptions) ? exceptions : []) {
    const rule = isObj(ex) ? ex.rule : null;
    const reason = isObj(ex) && typeof ex.reason === 'string' && ex.reason.trim()
      ? ex.reason.trim() : null;
    const kind = exceptionRuleKind(rule);
    manual.push({ rule: rule ?? null, reason, kind, auto: false });
    if (!reason) {
      failures.push('source-mix exception for rule "' + (rule ?? '(missing)') +
        '" has no reason — exceptions are never silent; add {rule, reason} or remove the exception');
    } else if (kind === 'unknown' || kind === null) {
      warnings.push('source-mix exception rule "' + (rule ?? '(missing)') +
        '" does not name a known rule (source-mix-quota | shadcn-interactive | html-non-vanilla); recorded but waives nothing');
    } else {
      waived.add(kind);
    }
  }

  // Unique planned ids (a duplicated id must not inflate the share).
  const seen = new Set();
  const entries = [];
  for (const entry of plan || []) {
    const id = typeof entry === 'string' ? entry : entry?.catalogue_id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    entries.push(typeof entry === 'string' ? { catalogue_id: id } : entry);
  }
  const total = entries.length;
  const applies = total >= SOURCE_MIX_MIN_PLAN;
  // v20.6 family/source caps + bespoke-frameless quota exclusion.
  const marketing = ['landing', 'commerce', 'local-business', 'portfolio', 'editorial', 'devtools'].includes(lower(surface));
  const familyCounts = new Map(); const sourceCounts = new Map();
  let watermelonSmoothui = 0; const bespokeFrameless = [];
  for (const entry of entries) {
    const comp = map.get(entry.catalogue_id) || null;
    const fam = lower(comp?.family || entry.family || '');
    if (fam) familyCounts.set(fam, (familyCounts.get(fam) || 0) + 1);
    const src = lower(comp?.source || entry.source || '');
    if (src) sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
    if (entrySources(entry, comp).some((x) => x === 'watermelon' || x === 'smoothui')) watermelonSmoothui++;
    if (entry.bespoke_frameless === true || entry.kind === 'bespoke-frameless') bespokeFrameless.push(entry.catalogue_id);
  }
  const familyCaps = { hero: 1, cta: 1, 'animation-transition': 2 };
  if (marketing || composition) {
    for (const [fam, n] of familyCounts) {
      const cap = familyCaps[fam] ?? 2;
      // hero +1 scene/template allowance: a second hero-family entry that is
      // a scene/template (threeui/templates source) is allowed.
      const sceneAllowance = fam === 'hero' && entries.some((e) => {
        const c = map.get(e.catalogue_id); return lower(c?.family) === 'hero' && ['threeui'].includes(lower(c?.source));
      }) ? 1 : 0;
      if (n > cap + sceneAllowance) failures.push(`family cap: family "${fam}" planned ${n} times (cap ${cap}${sceneAllowance ? '+1 scene' : ''}) — diversify section families (v20.6)`);
    }
    if (total >= 5 && watermelonSmoothui / total > 0.4 + 1e-9) {
      failures.push(`source cap: watermelon+smoothui ${watermelonSmoothui}/${total} (${Math.round(watermelonSmoothui / total * 100)}%) above 40% marketing ceiling — they are 89-90% card-cell sources; mix frameless sources (v20.6)`);
    }
  }

  const allComponents = [...map.values()];
  const familyCoverable = (family) => Boolean(family) && allComponents.some((c) =>
    lower(c.family) === lower(family) && isNewLibrary(null, c) &&
    c.frameworks && c.frameworks[frameworkKey] === true);
  const shadcnAvailable = allComponents.some((c) =>
    isShadcn(null, c) && c.frameworks && c.frameworks[frameworkKey] === true);

  const autoExceptions = [];
  let coverable = 0;
  let newLibrary = 0;
  let newLibraryTotal = 0;
  let shadcn = 0;
  const interactiveFamilies = [];
  const uncoveredByFamily = new Map();

  for (const entry of entries) {
    const comp = map.get(entry.catalogue_id) || null;
    const family = lower(comp?.family || entry.family || '');
    if (INTERACTIVE_FAMILIES.includes(family)) interactiveFamilies.push(family);
    if (isShadcn(entry, comp)) shadcn += 1;
    if (isNewLibrary(entry, comp)) newLibraryTotal += 1;
    if (!catalogueReadable) continue;
    if (entry.bespoke_frameless === true || entry.kind === 'bespoke-frameless') continue; // excluded from denominator, recorded below
    if (familyCoverable(family)) {
      coverable += 1;
      if (isNewLibrary(entry, comp)) newLibrary += 1;
    } else {
      if (!uncoveredByFamily.has(family || '(unknown)')) uncoveredByFamily.set(family || '(unknown)', []);
      uncoveredByFamily.get(family || '(unknown)').push(entry.catalogue_id);
    }
  }
  if (bespokeFrameless.length) autoExceptions.push({
    rule: 'source-mix-quota', kind: 'quota', auto: true, family: 'bespoke-frameless', stack: resolvedStack,
    catalogue_ids: bespokeFrameless,
    reason: 'bespoke frameless sections are excluded from the quota denominator (v20.6) — framelessness is not penalised',
  });
  for (const [family, ids] of uncoveredByFamily) {
    autoExceptions.push({
      rule: 'source-mix-quota', kind: 'quota', auto: true, family, stack: resolvedStack,
      catalogue_ids: ids,
      reason: 'no new-library sources (vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/smoothui) component (or vanilla port with that lineage) ' +
        'in family "' + family + '" is available for stack "' + resolvedStack +
        '" in the catalogue; excluded from the quota denominator',
    });
  }

  const share = coverable ? Math.round((newLibrary / coverable) * 1000) / 1000 : null;
  let quotaPass = null;
  let shadcnPass = null;

  if (!catalogueReadable) {
    warnings.push('source-mix quota not verified: catalogue unreadable — quota, shadcn rule and ' +
      'family coverage cannot be checked (strict mode fails on this)');
    quotaPass = null;
    shadcnPass = null;
  } else if (applies) {
    quotaPass = coverable === 0 || share >= SOURCE_MIX_MIN_SHARE;
    if (!quotaPass && !waived.has('quota')) {
      failures.push('source-mix quota: ' + newLibrary + '/' + coverable + ' coverable planned components (' +
        Math.round(share * 100) + '%) are from new-library sources (vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/smoothui) (or vanilla ports with that ' +
        'lineage); at least 40% required — swap planned ids to the new libraries or record ' +
        'source_mix_exceptions=[{rule:"source-mix-quota", reason:"..."}]');
    }
    // shadcn primitive must match an interactive job actually planned.
    for (const entry of entries) {
      const comp = map.get(entry.catalogue_id) || null;
      if (!isShadcn(entry, comp)) continue;
      const jobs = SHADCN_PRIMITIVE_JOBS[entry.catalogue_id];
      const fam = lower(comp?.family || entry.family || '');
      if (jobs && !jobs.includes(fam) && !interactiveFamilies.some((f) => jobs.includes(f))) {
        failures.push(`source-mix shadcn rule: "${entry.catalogue_id}" planned as family "${fam}" is plan pollution — this primitive serves ${jobs.join('|')}; use it as a primitive in a genuinely interactive section or drop it (v20.6)`);
      }
    }
    if (interactiveFamilies.length) {
      shadcnPass = shadcn >= 1;
      if (!shadcnPass && !shadcnAvailable) {
        autoExceptions.push({
          rule: 'shadcn-interactive', kind: 'shadcn', auto: true, stack: resolvedStack,
          catalogue_ids: [],
          reason: 'plan includes interactive families (' + uniq(interactiveFamilies).join(', ') +
            ') but no shadcn component is available for stack "' + resolvedStack +
            '" in the catalogue; shadcn requirement auto-excepted',
        });
        shadcnPass = true;
      } else if (!shadcnPass && !waived.has('shadcn')) {
        failures.push('source-mix shadcn rule: plan includes interactive families (' +
          uniq(interactiveFamilies).join(', ') + ') but no planned id is source=shadcn — add a shadcn ' +
          'component or record source_mix_exceptions=[{rule:"shadcn-interactive", reason:"..."}]');
      }
    } else {
      shadcnPass = true;
    }
  }

  return {
    total,
    coverable: catalogueReadable ? coverable : null,
    new_library: newLibrary,
    new_library_total: newLibraryTotal,
    share,
    min_share: SOURCE_MIX_MIN_SHARE,
    shadcn,
    interactive_families: uniq(interactiveFamilies),
    applies,
    quota_pass: quotaPass,
    shadcn_pass: shadcnPass,
    stack: resolvedStack,
    exceptions: [...manual, ...autoExceptions],
    family_counts: Object.fromEntries(familyCounts),
    source_counts: Object.fromEntries(sourceCounts),
    watermelon_smoothui: watermelonSmoothui,
    watermelon_smoothui_share: total ? Math.round(watermelonSmoothui / total * 1000) / 1000 : null,
    bespoke_frameless_excluded: bespokeFrameless,
    failures,
    warnings,
  };
}

// ---------- import / twin evidence ----------
export function importsFromSource(text) {
  const src = String(text || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ');
  const out = [];
  const patterns = [
    /\bimport\s+(?:type\s+)?(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bexport\s+(?:type\s+)?[^'";]*?\s+from\s+['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(src)) !== null) out.push(m[1]);
  }
  return out;
}

// Import statements with their local binding names (for Astro client:*
// island association). Side-effect / dynamic imports have no bindings.
export function importStatementsFromSource(text) {
  const src = String(text || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/^\s*\/\/.*$/gm, ' ');
  const out = [];
  const re = /\bimport\s+(?:type\s+)?([^'";]*?)(?:\s+from\s+)?['"]([^'"]+)['"]/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const clause = (m[1] || '').trim();
    const bindings = [];
    if (clause && !clause.startsWith('(')) {
      const named = clause.match(/\{([^}]*)\}/);
      if (named) {
        for (const part of named[1].split(',')) {
          const name = part.trim().split(/\s+as\s+/).pop()?.trim();
          if (name && /^[A-Za-z_$][\w$]*$/.test(name)) bindings.push(name);
        }
      }
      const head = clause.replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim();
      const ns = head.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
      if (ns) bindings.push(ns[1]);
      else if (/^[A-Za-z_$][\w$]*$/.test(head)) bindings.push(head);
    }
    out.push({ specifier: m[2], bindings });
  }
  for (const spec of importsFromSource(text)) {
    if (!out.some((s) => s.specifier === spec)) out.push({ specifier: spec, bindings: [] });
  }
  return out;
}

const stripExt = (p) => p.replace(/\.(tsx?|jsx?|mts|cts|mjs|cjs|vue|svelte|astro|html?)$/i, '');
const specExt = (p) => {
  const m = String(p).split(/[?#]/)[0].match(/\.([a-z]+)$/i);
  return m ? m[1].toLowerCase() : null;
};

// Does an import specifier resolve to this catalogue entry? Matches on
// suite folder + basename (without extension), accepting relative paths,
// the @/ alias, library paths (components/library/<suite>/<File>,
// components-library/<suite>/<File>) and the core catalogue path. A bare
// relative/@-aliased basename (a copied-in component file) also counts.
export function specifierMatchesComponent(specifier, comp) {
  if (!specifier || !comp?.path) return false;
  const spec = String(specifier).split(/[?#]/)[0].replace(/\\/g, '/');
  const specStem = stripExt(spec);
  const pathParts = String(comp.path).replace(/\\/g, '/').split('/');
  const base = stripExt(pathParts[pathParts.length - 1]);
  const suite = pathParts.length >= 2 ? pathParts[pathParts.length - 2] : null;
  const specParts = specStem.split('/').filter((p) => p && p !== '.');
  const specBase = specParts[specParts.length - 1];
  if (specBase !== base) return false;
  if (suite && specParts.length >= 2 && specParts[specParts.length - 2] === suite) return true;
  if (/^(\.\/|\.\.\/|@\/|~\/|\/)/.test(spec)) return true;
  if (specParts.includes('components-library') || specParts.includes('library')) return true;
  return false;
}

const hasUseClient = (text) =>
  /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]\s*;?/.test(String(text || ''));

const isInteractiveEntry = (entry, comp) =>
  INTERACTIVE_FAMILIES.includes(lower(comp?.family || entry?.family || ''));

// Per-stack built evidence for the planned ids.
//   files: [{path, text}] scanned source (target tree).
//   twinSources: {catalogue_id: text} vanilla twin source (html stack),
//     used for the behaviour check; omit when unreadable.
// Returns verified / missing ids plus failures and warnings. Marker
// presence is evaluated separately by evaluateComponentPlan.
export function importEvidence({
  plan = [], catalogue = null, resolvedStack = DEFAULT_STACK,
  files = [], exceptions = [], catalogueReadable = true, twinSources = {},
} = {}) {
  const failures = [];
  const warnings = [];
  const verified = [];
  const missing = [];
  const map = catalogueMap(catalogue);
  const waived = new Set(
    (Array.isArray(exceptions) ? exceptions : [])
      .filter((ex) => isObj(ex) && typeof ex.reason === 'string' && ex.reason.trim())
      .map((ex) => exceptionRuleKind(ex.rule))
      .filter(Boolean),
  );

  const seen = new Set();
  const entries = [];
  for (const entry of plan || []) {
    const id = typeof entry === 'string' ? entry : entry?.catalogue_id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    entries.push(typeof entry === 'string' ? { catalogue_id: id } : entry);
  }
  if (!entries.length) return { verified, missing, failures, warnings, stack: resolvedStack };

  if (!catalogueReadable) {
    warnings.push('import verification skipped: catalogue unreadable — planned ids cannot be ' +
      'resolved to component files (strict mode fails on this)');
    return { verified, missing: entries.map((e) => e.catalogue_id), failures, warnings, stack: resolvedStack, skipped: true };
  }

  const fileList = (files || []).map((f) => ({
    path: String(f.path || ''),
    text: String(f.text || ''),
    statements: importStatementsFromSource(f.text || ''),
  }));
  const allText = fileList.map((f) => f.text).join('\n');
  const hasBehaviour = /<script[\s>]/i.test(allText) || /data-behaviour\s*=/i.test(allText);

  for (const entry of entries) {
    const id = entry.catalogue_id;
    const comp = map.get(id) || null;
    if (!comp) {
      missing.push(id);
      failures.push('component-plan: planned id "' + id + '" is not in the catalogue — ' +
        'import/twin evidence cannot be verified; pick a registered catalogue id');
      continue;
    }

    if (resolvedStack === 'html-css-js') {
      const isVanilla = entrySources(entry, comp).includes('vanilla') ||
        lower(comp.source) === 'vanilla';
      if (!isVanilla) {
        if (waived.has('html-non-vanilla')) {
          verified.push(id);
          warnings.push('component-plan: planned non-vanilla id "' + id + '" on html-css-js ' +
            'accepted under a recorded exception');
        } else {
          missing.push(id);
          failures.push('component-plan: planned id "' + id + '" (source "' + (comp.source || 'unknown') +
            '") is not a vanilla twin but the stack is html-css-js — plan the vanilla twin or record ' +
            'source_mix_exceptions=[{rule:"html-non-vanilla", reason:"..."}]');
        }
        continue;
      }
      const twinFile = String(comp.path || '').split('/').pop();
      const referenced = twinFile && fileList.some((f) =>
        f.path.split('/').pop() === twinFile || f.text.includes(twinFile));
      if (!referenced) {
        missing.push(id);
        failures.push('component-plan: planned vanilla twin "' + id + '" (' + twinFile +
          ') is not included in the built tree — no link/script/iframe/include reference to ' +
          twinFile + ' and no copy of it in the target tree (marker alone is not evidence)');
        continue;
      }
      const twinText = twinSources[id];
      if (typeof twinText === 'string' && /<script[\s>]/i.test(twinText) && !hasBehaviour) {
        missing.push(id);
        failures.push('component-plan: vanilla twin "' + id + '" (' + twinFile + ') carries a ' +
          '<script> behaviour but the built page has no <script> tag or data-behaviour attribute — ' +
          'include the twin behaviour, not just its markup');
        continue;
      }
      verified.push(id);
      continue;
    }

    if (resolvedStack === 'expo') {
      // Web != native: no catalogue component imports into React Native.
      // Evidence = clean-room native port in components/native/ carrying a
      // `// catalogue-id: <id>` header, really imported (binding used) by
      // app/screen source, plus testID="component:<id>" marker (checked
      // as built marker by evaluateComponentPlan). Marker/comment alone,
      // an unused port, or a web import all FAIL.
      const portFiles = fileList.filter((f) =>
        /(^|\/)components\/native\//.test(f.path)
        && new RegExp('catalogue-id:\\s*' + id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(f.text));
      if (!portFiles.length) {
        missing.push(id);
        failures.push('component-plan: planned component "' + id + '" has no native port for stack "expo" — the catalogue is web code and cannot be imported into React Native; port the pattern clean-room into components/native/ with a "// catalogue-id: ' + id + '" header, import it from a screen, and mark its root testID="component:' + id + '"');
        continue;
      }
      const portNames = portFiles.map((f) => f.path.split('/').pop().replace(/\.[^.]+$/, ''));
      let imported = false;
      for (const file of fileList) {
        if (/(^|\/)components\/native\//.test(file.path)) continue;
        for (const stmt of file.statements) {
          const base = stmt.specifier.split('/').pop().replace(/\.[^.]+$/, '');
          if (!portNames.includes(base)) continue;
          if (!/(^|\/)native\//.test(stmt.specifier) && !stmt.specifier.includes('components/native')) continue;
          if (stmt.bindings.length && !stmt.bindings.some((name) =>
            new RegExp('\\b' + name + '\\b').test(file.text.replace(/^\s*import[\s\S]*?['"][^'"]+['"];?/gm, '')))) continue;
          imported = true;
          break;
        }
        if (imported) break;
      }
      if (!imported) {
        missing.push(id);
        failures.push('component-plan: native port for "' + id + '" exists in components/native/ but no screen imports and uses it — an unused port is not evidence');
        continue;
      }
      verified.push(id);
      continue;
    }

    // Framework stacks: an actual import must resolve to the component.
    // Evidence must come from APP source, not the library itself: a
    // synced-but-unused library (barrel re-exports, sibling imports
    // inside components/library or components-library) is not usage.
    // The imported binding must also be used in that file.
    let found = null;
    for (const file of fileList) {
      if (/(^|\/)(components\/library|components-library)\//.test(file.path)) continue;
      for (const stmt of file.statements) {
        if (!specifierMatchesComponent(stmt.specifier, comp)) continue;
        const ext = specExt(stmt.specifier);
        if (resolvedStack === 'vue' && ext !== 'vue') continue;
        if (resolvedStack === 'svelte' && ext !== 'svelte') continue;
        if ((resolvedStack === 'react-tailwind' || resolvedStack === 'nextjs') &&
            ext && !['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'mts', 'cts'].includes(ext)) continue;
        if (resolvedStack === 'astro') {
          const nativeAstro = ext === 'astro' || (!ext && /\.astro$/i.test(comp.path || ''));
          if (!nativeAstro) {
            // React island: the imported binding must be used with a
            // client:* directive in the same file.
            const island = stmt.bindings.length
              ? stmt.bindings.some((name) =>
                  new RegExp('<' + name + '\\b[^>]*\\bclient:(load|idle|visible|media|only)\\b').test(file.text))
              : /\bclient:(load|idle|visible|media|only)\b/.test(file.text);
            if (!island) continue;
          }
        }
        if (stmt.bindings.length && !stmt.bindings.some((name) =>
          new RegExp('\\b' + name + '\\b').test(file.text.replace(/^\s*import[\s\S]*?['\"][^'\"]+['\"];?/gm, '')))) continue;
        found = { file, stmt };
        break;
      }
      if (found) break;
    }

    if (!found) {
      missing.push(id);
      const hint = resolvedStack === 'vue'
        ? 'import the .vue adapter/port file for it'
        : resolvedStack === 'svelte'
          ? 'import the .svelte adapter/port file for it'
          : resolvedStack === 'astro'
            ? 'import it as a native .astro component or as a React island used with a client:* directive'
            : 'import the component file (relative, @/ alias or library path)';
      failures.push('component-plan: planned component "' + id + '" has no import in the scanned ' +
        'source for stack "' + resolvedStack + '" — a data-component marker alone is not evidence; ' + hint);
      continue;
    }
    verified.push(id);

    if (resolvedStack === 'nextjs' && isInteractiveEntry(entry, comp) &&
        !hasUseClient(found.file.text) &&
        (/(^|\/)app\//.test(found.file.path) ||
          /(^|\/)(page|layout|template|route)\.[tj]sx?$/.test(found.file.path) ||
          /server/.test(found.file.path))) {
      warnings.push('component-plan: interactive component "' + id + '" is imported in "' +
        found.file.path + '" without a \'use client\' directive — in the Next App Router that ' +
        'file is a server component; add \'use client\' or move the import behind a client boundary');
    }
  }

  return { verified, missing, failures, warnings, stack: resolvedStack };
}

export function evaluateComponentPlan({
  planned = [], built = [], recentBuilds = [],
  // v20.2 optional evidence inputs. Import/twin verification runs only
  // when the caller supplies sourceFiles (checker / verify); legacy
  // marker-only callers keep the v20.1 behaviour.
  planEntries = null, catalogue = null, catalogueReadable = true,
  resolvedStack = null, sourceFiles = null, exceptions = [],
  twinSources = {}, concept = null, project = null, conceptBuilds = null,
} = {}) {
  const plannedU = uniq(planned);
  const builtU = uniq(built);
  const missing = plannedU.filter((id) => !builtU.includes(id));
  const extra = builtU.filter((id) => !plannedU.includes(id));
  const overlaps = [];
  for (const entry of recentBuilds || []) {
    const recent = recentComponentIds(entry);
    if (!recent.length || !builtU.length) continue;
    const shared = builtU.filter((id) => recent.includes(id));
    overlaps.push({
      project: entry.project || entry.date || 'unknown',
      ratio: Math.round((shared.length / builtU.length) * 1000) / 1000,
      shared,
    });
  }
  overlaps.sort((a, b) => b.ratio - a.ratio);
  const maxOverlap = overlaps.length ? overlaps[0].ratio : 0;
  const failures = [];
  const warnings = [];
  if (plannedU.length && missing.length) {
    failures.push('component-plan: planned catalogue components missing from built markup (no data-component marker): ' + missing.join(', '));
  }
  if (plannedU.length && extra.length) {
    warnings.push('component-plan: built data-component markers not in the brief plan: ' + extra.join(', ') + ' — add them to component_plan or remove the markers');
  }
  if (maxOverlap > 0.8) {
    failures.push('component-plan overlap ' + maxOverlap + ' > 0.8 vs recent build "' + overlaps[0].project + '" — near-identical component set inside the diversity window; swap section variants');
  } else if (maxOverlap > 0.5) {
    warnings.push('component-plan overlap ' + maxOverlap + ' > 0.5 vs recent build "' + overlaps[0].project + '" (diversity baton threshold) — consider swapping a section variant');
  }

  let imports = null;
  if (sourceFiles !== null && sourceFiles !== undefined) {
    imports = importEvidence({
      plan: planEntries && planEntries.length
        ? planEntries
        : plannedU.map((id) => ({ catalogue_id: id })),
      catalogue,
      catalogueReadable,
      resolvedStack: resolvedStack || DEFAULT_STACK,
      files: sourceFiles,
      exceptions,
      twinSources,
    });
    failures.push(...imports.failures);
    warnings.push(...imports.warnings);
  }

  let conceptRepeat = null;
  if (concept) {
    conceptRepeat = evaluateConceptRepeat({
      concept, project, recentBuilds: conceptBuilds ?? recentBuilds,
    });
    failures.push(...conceptRepeat.failures);
    warnings.push(...conceptRepeat.warnings);
  }

  return {
    planned: plannedU,
    built: builtU,
    builtMarkers: built,
    missing,
    extra,
    overlaps,
    maxOverlap,
    ...(imports ? { imports } : {}),
    ...(conceptRepeat ? { conceptRepeat } : {}),
    failures,
    warnings,
    status: failures.length ? 'FAIL' : plannedU.length ? 'PASS' : 'no_plan',
  };
}

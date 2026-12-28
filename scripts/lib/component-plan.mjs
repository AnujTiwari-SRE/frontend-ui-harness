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
//     ports whose CATALOGUE lineage/derived_from names one of those).
//     Source/lineage/family are read from the catalogue ONLY — a plan
//     entry claiming source:"skiper" proves nothing (security group D). "Coverable" = the planned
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

// --- comment/string lexer (security group D) -------------------------------
// Evidence must be real code/markup, never text inside a comment or a
// string literal. maskCommentsAndStrings blanks comment (and optionally
// string/regex/template) spans in place — same length, newlines kept, so
// offsets and line numbers stay true — and reports the spans so callers
// can reject a match that starts inside a string while still reading
// legitimate attribute/specifier values from the comment-masked text.
// Heuristic, no AST: a quote only opens a string after an operator /
// keyword / attribute '=', so JSX-text apostrophes do not blank the file.
const LEX_STRING_KEYWORDS = new Set(['return', 'typeof', 'case', 'in', 'of', 'new',
  'delete', 'void', 'yield', 'await', 'from', 'import', 'export', 'throw']);
function lexPrevSignificant(text, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(text[j])) j--;
  if (j < 0) return { ch: '', word: '' };
  let k = j;
  while (k >= 0 && /[A-Za-z_$]/.test(text[k])) k--;
  return { ch: text[j], word: text.slice(k + 1, j + 1) };
}
function lexOpensString(text, i) {
  const { ch, word } = lexPrevSignificant(text, i);
  if (!ch) return true;
  if (LEX_STRING_KEYWORDS.has(word)) return true;
  return '=({[,;:!&|?+-*%<>~^'.includes(ch);
}
export function maskCommentsAndStrings(text, { strings = true, lineComments = true } = {}) {
  const src = String(text || '');
  const out = src.split('');
  const stringSpans = [];
  const commentSpans = [];
  const blank = (a, b) => {
    for (let i = a; i < b && i < out.length; i++) if (out[i] !== '\n') out[i] = ' ';
  };
  // Stack frames: {type:'template'} or {type:'expr', depth} for ${...}.
  const stack = [];
  let i = 0;
  while (i < src.length) {
    const top = stack[stack.length - 1];
    if (top?.type === 'template') {
      if (src[i] === '\\') { i += 2; continue; }
      if (src[i] === '`') {
        top.segments.push([top.segStart, i + 1]);
        stringSpans.push({ start: top.start, end: i + 1, quote: '`', markup: top.markup });
        if (strings && !top.markup) for (const [a, b] of top.segments) blank(a, b);
        stack.pop(); i++; continue;
      }
      if (src[i] === '$' && src[i + 1] === '{') {
        // Keep ${...} as code; blank the template text around it later
        // by recording segments.
        top.segments.push([top.segStart, i]);
        stack.push({ type: 'expr', depth: 1 });
        i += 2; continue;
      }
      i++; continue;
    }
    const two = src.slice(i, i + 2);
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i + 4);
      const stop = end < 0 ? src.length : end + 3;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end < 0 ? src.length : end + 2;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    if (lineComments && two === '//' && lexPrevSignificant(src, i).ch !== ':') {
      let stop = src.indexOf('\n', i);
      if (stop < 0) stop = src.length;
      commentSpans.push({ start: i, end: stop, text: src.slice(i, stop) });
      blank(i, stop); i = stop; continue;
    }
    const ch = src[i];
    if (top?.type === 'expr') {
      if (ch === '{') top.depth++;
      else if (ch === '}') {
        top.depth--;
        if (top.depth === 0) {
          stack.pop();
          const tpl = stack[stack.length - 1];
          if (tpl?.type === 'template') tpl.segStart = i + 1;
          i++; continue;
        }
      }
    }
    if (ch === '`' && lexOpensString(src, i)) {
      // Angular inline templates (template: `...`) and Lit html`...`
      // are rendered markup, not string evidence: keep them unmasked.
      const markup = /(?:^|[\s{,])template\s*:\s*$/.test(src.slice(Math.max(0, i - 40), i))
        || /\bhtml\s*$/.test(src.slice(Math.max(0, i - 20), i));
      stack.push({ type: 'template', start: i, segStart: i, segments: [], markup });
      i++; continue;
    }
    if ((ch === '"' || ch === "'") && lexOpensString(src, i)) {
      let j = i + 1;
      while (j < src.length && src[j] !== ch && src[j] !== '\n') {
        if (src[j] === '\\') j++;
        j++;
      }
      const stop = Math.min(j + 1, src.length);
      stringSpans.push({ start: i, end: stop, quote: ch });
      if (strings) blank(i, stop);
      i = stop; continue;
    }
    if (ch === '/' && src[i - 1] !== '<' && lexOpensString(src, i)) { // '</' is a closing tag, never a regex
      // Regex literal (division has an operand before it, handled by
      // lexOpensString): blank it so /data-component="x"/ cannot fake.
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < src.length && src[j] !== '\n') {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === '[') inClass = true;
        else if (src[j] === ']') inClass = false;
        else if (src[j] === '/' && !inClass) { closed = true; break; }
        j++;
      }
      if (closed) {
        stringSpans.push({ start: i, end: j + 1, quote: '/' });
        if (strings) blank(i, j + 1);
        i = j + 1; continue;
      }
    }
    i++;
  }
  for (const frame of stack) {
    if (frame.type !== 'template') continue;
    frame.segments.push([frame.segStart, src.length]);
    stringSpans.push({ start: frame.start, end: src.length, quote: '`', markup: frame.markup });
    if (strings && !frame.markup) for (const [a, b] of frame.segments) blank(a, b);
  }
  return { masked: out.join(''), stringSpans, commentSpans };
}
export function lexedText(text) {
  const full = maskCommentsAndStrings(text, { strings: true });
  const code = maskCommentsAndStrings(text, { strings: false });
  return {
    text: String(text || ''),
    code: code.masked,          // comments blanked, strings kept
    masked: full.masked,        // comments + strings blanked
    stringSpans: full.stringSpans,
    commentSpans: full.commentSpans,
    insideString: (index) => full.stringSpans.some((s) => !s.markup && index >= s.start && index < s.end),
  };
}

// Evidence files: tests/docs/fixtures/stories never prove a build uses a
// component (a test importing it, a doc quoting the marker). Build output
// and dependencies are likewise not app source.
export function isEvidencePath(path) {
  const p = String(path || '').replace(/\\/g, '/');
  if (/\.(md|markdown)$/i.test(p)) return false;
  if (/\.(test|spec|stories|story)\.[a-z]+$/i.test(p)) return false;
  const segments = p.split('/').filter(Boolean);
  const banned = new Set(['__tests__', 'test', 'tests', 'spec', 'specs', 'fixtures',
    'fixture', 'docs', 'doc', 'documentation', '__mocks__', 'node_modules', 'dist',
    'build', 'out', '.next', 'coverage', 'vendor', '.git']);
  return !segments.some((seg) => banned.has(seg.toLowerCase()));
}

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
  // A marker inside a comment or a string literal is not built markup.
  const lex = lexedText(html);
  const ids = [];
  const re = /data-component\s*=\s*(?:"([^"]+)"|'([^']+)'|\{?\s*["'`]([^"'`]+)["'`]\s*\}?)/g;
  let m;
  while ((m = re.exec(lex.code)) !== null) {
    if (lex.insideString(m.index)) continue;
    const id = (m[1] || m[2] || m[3] || '').trim();
    if (id) ids.push(id);
  }
  // Native marker (expo): testID="component:<catalogue-id>" on the port root.
  const nativeRe = /testID\s*=\s*(?:"component:([^"]+)"|'component:([^']+)'|\{\s*["'`]component:([^"'`]+)["'`]\s*\})/g;
  while ((m = nativeRe.exec(lex.code)) !== null) {
    if (lex.insideString(m.index)) continue;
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

// Effective source of a planned entry: the CATALOGUE entry's source and
// catalogue lineage/derived_from only. The plan entry is author-supplied
// data; its source/lineage fields are claims, not evidence, and are
// ignored for quota/shadcn/vanilla decisions (security group D).
export function entrySources(entry, comp) {
  const sources = [];
  if (comp?.source) sources.push(lower(comp.source));
  sources.push(...lineageSources(comp));
  return uniq(sources.filter(Boolean));
}

const isNewLibrary = (entry, comp) =>
  entrySources(entry, comp).some((s) => NEW_LIBRARY_SOURCES.includes(s));
const isShadcn = (entry, comp) => entrySources(entry, comp).includes('shadcn');

// Exceptions are exact, reasoned and capped (security group D): the rule
// must be one of the three canonical names verbatim ('all', 'quota' or a
// substring waives nothing), the reason must be >= 20 chars, at most one
// exception per rule and at most MAX_SOURCE_MIX_EXCEPTIONS in total.
export const SOURCE_MIX_EXCEPTION_RULES = {
  'source-mix-quota': 'quota',
  'shadcn-interactive': 'shadcn',
  'html-non-vanilla': 'html-non-vanilla',
};
export const MAX_SOURCE_MIX_EXCEPTIONS = 2;
export const MIN_EXCEPTION_REASON = 20;
function exceptionRuleKind(rule) {
  return SOURCE_MIX_EXCEPTION_RULES[String(rule ?? '')] ?? null;
}
export function validateSourceMixExceptions(exceptions) {
  const manual = [];
  const waived = new Set();
  const failures = [];
  const list = Array.isArray(exceptions) ? exceptions : [];
  list.forEach((ex, idx) => {
    const rule = isObj(ex) ? ex.rule : null;
    const reason = isObj(ex) && typeof ex.reason === 'string' && ex.reason.trim()
      ? ex.reason.trim() : null;
    const kind = exceptionRuleKind(rule);
    manual.push({ rule: rule ?? null, reason, kind, auto: false });
    if (idx >= MAX_SOURCE_MIX_EXCEPTIONS) {
      failures.push('source-mix exception cap: more than ' + MAX_SOURCE_MIX_EXCEPTIONS +
        ' manual exceptions recorded — exception for rule "' + (rule ?? '(missing)') +
        '" waives nothing; fix the plan instead of stacking exceptions');
    } else if (!kind) {
      failures.push('source-mix exception rule "' + (rule ?? '(missing)') +
        '" is not an exact rule name (source-mix-quota | shadcn-interactive | html-non-vanilla) — recorded but waives nothing');
    } else if (!reason || reason.length < MIN_EXCEPTION_REASON) {
      failures.push('source-mix exception for rule "' + rule + '" has no reason of at least ' +
        MIN_EXCEPTION_REASON + ' characters — exceptions are never silent or perfunctory; ' +
        'add {rule, reason:"<why this build cannot meet the rule>"} or remove the exception');
    } else if (waived.has(kind)) {
      failures.push('source-mix exception cap: duplicate exception for rule "' + rule +
        '" — one exception per rule; the duplicate waives nothing');
    } else {
      waived.add(kind);
    }
  });
  return { manual, waived, failures };
}

// Source-mix quota evaluation. Pure: caller supplies the plan entries,
// the catalogue (Map | array | {components}), the resolved stack and the
// brief's manual exceptions. `catalogueReadable: false` FAILs: quota on
// unverifiable data is not a pass (security group D).
export function evaluateSourceMix({
  plan = [], catalogue = null, resolvedStack = DEFAULT_STACK,
  exceptions = [], catalogueReadable = true, surface = null, composition = null,
} = {}) {
  const failures = [];
  const warnings = [];
  const map = catalogueMap(catalogue);
  const frameworkKey = STACK_FRAMEWORK[resolvedStack] || 'react';

  const { manual, waived, failures: exceptionFailures } =
    validateSourceMixExceptions(exceptions);
  failures.push(...exceptionFailures);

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
  let watermelonSmoothui = 0;
  // Bespoke-frameless quota exclusion is capped and evidence-bound
  // (security group D): at most min(2, ceil(plan/3)) entries, each with
  // catalogue framing evidence (framing none|hairline, box_load <= 1) or
  // a recorded bespoke_evidence string (>= 20 chars) naming its section.
  // An unevidenced or over-cap claim FAILs and stays in the denominator.
  const bespokeCap = Math.min(2, Math.ceil(total / 3));
  const bespokeFrameless = [];
  const bespokeClaimed = entries.filter((e) =>
    e.bespoke_frameless === true || e.kind === 'bespoke-frameless');
  for (const entry of bespokeClaimed) {
    const comp = map.get(entry.catalogue_id) || null;
    const catalogueEvidence = comp &&
      ['none', 'hairline'].includes(lower(comp.framing)) &&
      Number(comp.box_load ?? 99) <= 1;
    const recordedEvidence =
      typeof (entry.bespoke_evidence ?? entry.evidence) === 'string' &&
      (entry.bespoke_evidence ?? entry.evidence).trim().length >= 20 &&
      typeof entry.section === 'string' && entry.section.trim();
    if (!catalogueReadable) continue; // unreadable catalogue FAILs below
    if (!catalogueEvidence && !recordedEvidence) {
      failures.push('bespoke-frameless claim for "' + entry.catalogue_id +
        '" has no evidence — catalogue framing is "' + (comp?.framing ?? 'unknown') +
        '" (box_load ' + (comp?.box_load ?? 'unknown') + ') and no bespoke_evidence ' +
        '(>= 20 chars) + section is recorded; the entry stays in the quota denominator');
    } else if (bespokeFrameless.length >= bespokeCap) {
      failures.push('bespoke-frameless cap: "' + entry.catalogue_id + '" exceeds the cap of ' +
        bespokeCap + ' excluded entr' + (bespokeCap === 1 ? 'y' : 'ies') + ' for a plan of ' +
        total + ' — bespoke sections cannot swallow the quota denominator');
    } else {
      bespokeFrameless.push(entry.catalogue_id);
    }
  }
  for (const entry of entries) {
    const comp = map.get(entry.catalogue_id) || null;
    // Family/source from the catalogue only; plan-entry claims ignored.
    const fam = lower(comp?.family || '');
    if (fam) familyCounts.set(fam, (familyCounts.get(fam) || 0) + 1);
    const src = lower(comp?.source || '');
    if (src) sourceCounts.set(src, (sourceCounts.get(src) || 0) + 1);
    if (entrySources(entry, comp).some((x) => x === 'watermelon' || x === 'smoothui')) watermelonSmoothui++;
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
    if (catalogueReadable && !comp && !bespokeFrameless.includes(entry.catalogue_id)) {
      failures.push('source-mix: planned id "' + entry.catalogue_id +
        '" is not in the catalogue — source/lineage/family cannot be verified from ' +
        'plan-entry claims; pick a registered catalogue id');
    }
    const family = lower(comp?.family || '');
    if (INTERACTIVE_FAMILIES.includes(family)) interactiveFamilies.push(family);
    if (isShadcn(entry, comp)) shadcn += 1;
    if (isNewLibrary(entry, comp)) newLibraryTotal += 1;
    if (!catalogueReadable) continue;
    if (bespokeFrameless.includes(entry.catalogue_id)) continue; // capped+evidenced exclusion, recorded below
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
    // Fail closed by default (security group D): an unreadable catalogue
    // means quota/shadcn/coverage are unverifiable, which is a FAIL, not
    // a warning a non-strict run waves through.
    failures.push('source-mix quota not verified: catalogue unreadable — quota, shadcn rule and ' +
      'family coverage cannot be checked; restore core/components-library/catalogue.json');
    quotaPass = false;
    shadcnPass = false;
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
      const fam = lower(comp?.family || '');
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
    bespoke_frameless_cap: bespokeCap,
    failures,
    warnings,
  };
}

// ---------- import / twin evidence ----------
// An import inside a comment or a string literal is not an import.
export function importsFromSource(text) {
  return importStatementsFromSource(text).map((s) => s.specifier);
}

// Import statements with local binding names. Kinds: 'import' (static),
// 'dynamic' (import()/require with an assignment binding), 'reexport'
// (export ... from — binds nothing locally, never usage evidence) and
// 'side-effect' (no binding, never rendered usage).
export function importStatementsFromSource(text) {
  const lex = lexedText(text);
  const src = lex.code;
  const out = [];
  const push = (specifier, bindingDetails, kind) => {
    out.push({
      specifier,
      bindings: bindingDetails.map((b) => b.name),
      bindingDetails,
      kind,
    });
  };
  const parseClause = (clause) => {
    const details = [];
    const named = clause.match(/\{([^}]*)\}/);
    if (named) {
      for (const part of named[1].split(',')) {
        const seg = part.trim().replace(/^type\s+/, '');
        if (!seg) continue;
        const [imported, local] = seg.split(/\s+as\s+/).map((x) => x.trim());
        const name = local || imported;
        if (name && /^[A-Za-z_$][\w$]*$/.test(name)) {
          details.push({ name, imported, kind: 'named' });
        }
      }
    }
    const head = clause.replace(/\{[^}]*\}/, '').replace(/,/g, ' ').trim();
    const ns = head.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/);
    if (ns) details.push({ name: ns[1], imported: '*', kind: 'namespace' });
    else if (/^[A-Za-z_$][\w$]*$/.test(head)) {
      details.push({ name: head, imported: 'default', kind: 'default' });
    }
    return details;
  };
  let m;
  const staticRe = /\bimport\s+(?:type\s+)?([^'";]*?)(?:\s+from\s+)?['"]([^'"]+)['"]/g;
  while ((m = staticRe.exec(src)) !== null) {
    if (lex.insideString(m.index)) continue;
    const clause = (m[1] || '').trim();
    if (clause.startsWith('(')) continue; // dynamic, handled below
    const details = clause ? parseClause(clause) : [];
    push(m[2], details, details.length ? 'import' : 'side-effect');
  }
  const reexportRe = /\bexport\s+(?:type\s+)?[^'";]*?\s+from\s+['"]([^'"]+)['"]/g;
  while ((m = reexportRe.exec(src)) !== null) {
    if (lex.insideString(m.index)) continue;
    push(m[1], [], 'reexport');
  }
  // Dynamic import / require with an assignment binding:
  //   const X = lazy(() => import('...'))   const X = await import('...')
  //   const { default: X } = await import('...')   const X = require('...')
  const dynamicRe = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*|\{[^}]*\})\s*=\s*(?:[A-Za-z_$][\w$.]*\s*\(\s*(?:\(\s*\)\s*=>\s*)?|\(\s*\)\s*=>\s*|await\s+)?(?:import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g;
  const dynamicSpans = [];
  while ((m = dynamicRe.exec(src)) !== null) {
    if (lex.insideString(m.index)) continue;
    dynamicSpans.push(m.index);
    const target = m[1].trim();
    const details = [];
    if (target.startsWith('{')) {
      for (const part of target.slice(1, -1).split(',')) {
        const seg = part.trim();
        if (!seg) continue;
        const [imported, local] = seg.split(/\s*:\s*/).map((x) => x.trim());
        const name = local || imported;
        if (name && /^[A-Za-z_$][\w$]*$/.test(name)) {
          details.push({ name, imported, kind: 'named' });
        }
      }
    } else {
      details.push({ name: target, imported: 'default', kind: 'default' });
    }
    push(m[2], details, 'dynamic');
  }
  // Bare dynamic import()/require() with no binding: recorded, but it is
  // not rendered usage and cannot verify a planned component.
  const bareRe = /\b(?:import|require)\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  while ((m = bareRe.exec(src)) !== null) {
    if (lex.insideString(m.index)) continue;
    if (out.some((s) => s.specifier === m[1] && s.kind === 'dynamic')) continue;
    push(m[1], [], 'side-effect');
  }
  return out;
}

const stripExt = (p) => p.replace(/\.(tsx?|jsx?|mts|cts|mjs|cjs|vue|svelte|astro|html?)$/i, '');
const specExt = (p) => {
  const m = String(p).split(/[?#]/)[0].match(/\.([a-z]+)$/i);
  return m ? m[1].toLowerCase() : null;
};

// Does an import specifier resolve to this catalogue entry's LIBRARY
// path? The specifier must end with the catalogue path below
// components-library/ (suite + file, templates keep both segments) and
// be rooted at components/library/, components-library/ or the core
// catalogue path. A bare relative/@-aliased basename (./AuroraHero, a
// hand-rolled namesake) does NOT match — copied-in files verify by
// content instead (see importEvidence catalogueContents).
export function specifierMatchesComponent(specifier, comp) {
  if (!specifier || !comp?.path) return false;
  const spec = String(specifier).split(/[?#]/)[0].replace(/\\/g, '/');
  const specParts = stripExt(spec).split('/').filter((p) => p && p !== '.');
  const compPath = String(comp.path).replace(/\\/g, '/');
  const libIdx = compPath.indexOf('components-library/');
  const rel = libIdx >= 0
    ? compPath.slice(libIdx + 'components-library/'.length)
    : compPath.split('/').slice(-2).join('/');
  const relParts = stripExt(rel).split('/').filter(Boolean);
  if (specParts.length <= relParts.length) return false;
  const tail = specParts.slice(-relParts.length);
  if (!tail.every((part, i) => part === relParts[i])) return false;
  const before = specParts.slice(0, -relParts.length);
  const last = before[before.length - 1];
  const prev = before[before.length - 2];
  return last === 'components-library' ||
    (last === 'library' && prev === 'components');
}

const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const kebabName = (name) => name
  .replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

// Rendered usage of an imported binding in the same file: a JSX/Vue/
// Svelte/Astro tag (<Binding, <binding-kebab, namespace <Ns.Member where
// Member is the catalogue file base), createElement/h/jsx(Binding), or a
// component/element route slot. A mention in a string/comment (masked
// away), a dead const, or a re-export is not rendered usage.
export function bindingRendered(maskedText, detail, comp) {
  const name = escapeRe(detail.name);
  const base = comp?.path
    ? stripExt(String(comp.path).replace(/\\/g, '/').split('/').pop())
    : null;
  if (detail.kind === 'namespace') {
    if (!base) return false;
    const member = escapeRe(base);
    return new RegExp('<' + name + '\\.' + member + '\\b').test(maskedText) ||
      new RegExp('\\b(?:createElement|h|jsx|jsxs)\\s*\\(\\s*' + name + '\\.' + member + '\\b').test(maskedText);
  }
  return new RegExp('<' + name + '(?=[\\s/>]|\\.)').test(maskedText) ||
    new RegExp('<' + escapeRe(kebabName(detail.name)) + '(?=[\\s/>])').test(maskedText) ||
    new RegExp('\\b(?:createElement|h|jsx|jsxs)\\s*\\(\\s*' + name + '\\b').test(maskedText) ||
    new RegExp('\\b(?:component|element|Component|Element)\\s*(?::\\s*|=\\s*\\{\\s*)' + name + '\\b').test(maskedText);
}

// Token-multiset Dice similarity of two source texts (comments masked,
// strings kept — class names are content). Used to verify a copied-in
// component file really is the catalogue component, and that a library
// file present in the scanned tree is not a dummy namesake.
export function contentSimilarity(a, b) {
  const tokens = (t) => {
    const map = new Map();
    for (const tok of lexedText(t).code.toLowerCase().match(/[a-z0-9]+/g) || []) {
      map.set(tok, (map.get(tok) || 0) + 1);
    }
    return map;
  };
  const ma = tokens(a);
  const mb = tokens(b);
  let shared = 0;
  let total = 0;
  for (const [tok, n] of ma) { total += n; shared += Math.min(n, mb.get(tok) || 0); }
  for (const n of mb.values()) total += n;
  return total ? (2 * shared) / total : 0;
}

const RESOLVE_EXTS = ['', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.cjs',
  '.vue', '.svelte', '.astro', '.html', '/index.tsx', '/index.ts',
  '/index.jsx', '/index.js'];
function normalisePath(p) {
  const parts = [];
  for (const seg of String(p).replace(/\\/g, '/').split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') parts.pop();
    else parts.push(seg);
  }
  return parts.join('/');
}
// Resolve an import specifier to a file in the scanned tree, if present.
function resolveSpecifierFile(fromPath, specifier, fileList) {
  const spec = String(specifier).split(/[?#]/)[0].replace(/\\/g, '/');
  const candidates = new Set();
  if (spec.startsWith('./') || spec.startsWith('../')) {
    const dir = String(fromPath || '').replace(/\\/g, '/').split('/').slice(0, -1).join('/');
    candidates.add(normalisePath(dir + '/' + spec));
  } else if (spec.startsWith('@/') || spec.startsWith('~/')) {
    candidates.add(normalisePath(spec.slice(2)));
  } else if (spec.startsWith('/')) {
    candidates.add(normalisePath(spec));
  } else {
    candidates.add(normalisePath(spec));
  }
  const relative = spec.startsWith('./') || spec.startsWith('../');
  for (const file of fileList) {
    const fp = normalisePath(file.path);
    for (const cand of candidates) {
      for (const ext of RESOLVE_EXTS) {
        if (fp === cand + ext) return file;
        // Alias/bare specifiers resolve by path suffix; relative ones
        // must land exactly where they point.
        if (!relative && fp.endsWith('/' + cand + ext)) return file;
      }
    }
  }
  return null;
}

const hasUseClient = (text) =>
  /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]\s*;?/
    .test(lexedText(text).code);

const isInteractiveEntry = (entry, comp) =>
  INTERACTIVE_FAMILIES.includes(lower(comp?.family || ''));

// Per-stack built evidence for the planned ids.
//   files: [{path, text}] scanned source (target tree). Tests/docs/
//     fixtures/stories and build output are excluded — they never prove
//     the build renders a component.
//   twinSources: {catalogue_id: text} vanilla twin source (html stack).
//   catalogueContents: {catalogue_id: text} catalogue component source,
//     used to verify copied-in files by content and to reject dummy
//     namesakes sitting at a library path in the scanned tree. When
//     omitted, only the library-path route verifies (a copied-in file
//     outside the library path cannot be content-checked).
// Evidence law (security group D): comments/strings prove nothing; the
// import must resolve to the catalogue library path (or a content-
// verified copy); the imported binding must be RENDERED in app source;
// an unreadable catalogue FAILs by default.
// Returns verified / missing ids plus failures and warnings. Marker
// presence is evaluated separately by evaluateComponentPlan.
export function importEvidence({
  plan = [], catalogue = null, resolvedStack = DEFAULT_STACK,
  files = [], exceptions = [], catalogueReadable = true, twinSources = {},
  catalogueContents = {},
} = {}) {
  const failures = [];
  const warnings = [];
  const verified = [];
  const missing = [];
  const map = catalogueMap(catalogue);
  const { waived, failures: exceptionFailures } =
    validateSourceMixExceptions(exceptions);
  failures.push(...exceptionFailures);

  const seen = new Set();
  const entries = [];
  for (const entry of plan || []) {
    const id = typeof entry === 'string' ? entry : entry?.catalogue_id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    entries.push(typeof entry === 'string' ? { catalogue_id: id } : entry);
  }
  if (!entries.length) return { verified, missing, failures, warnings, stack: resolvedStack };

  if (!catalogueReadable || map.size === 0) {
    failures.push('import verification failed: catalogue unreadable or empty — planned ids ' +
      'cannot be resolved to component files; restore core/components-library/catalogue.json ' +
      '(an unreadable catalogue is a FAIL by default, not a marker-only pass)');
    return {
      verified, missing: entries.map((e) => e.catalogue_id),
      failures, warnings, stack: resolvedStack, skipped: true,
    };
  }

  const fileList = (files || [])
    .filter((f) => isEvidencePath(f.path))
    .map((f) => {
      const text = String(f.text || '');
      return {
        path: String(f.path || ''),
        text,
        lex: lexedText(text),
        statements: importStatementsFromSource(text),
      };
    });
  const hasBehaviour = fileList.some((f) =>
    /<script[\s>]/i.test(f.lex.masked) || /data-behaviour\s*=/i.test(f.lex.masked));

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
      const isVanilla = lower(comp.source) === 'vanilla';
      if (!isVanilla) {
        if (waived.has('html-non-vanilla')) {
          verified.push(id);
          warnings.push('component-plan: planned non-vanilla id "' + id + '" on html-css-js ' +
            'accepted under a recorded exception');
        } else {
          missing.push(id);
          failures.push('component-plan: planned id "' + id + '" (source "' + (comp.source || 'unknown') +
            '") is not a vanilla twin but the stack is html-css-js — plan the vanilla twin or record ' +
            'source_mix_exceptions=[{rule:"html-non-vanilla", reason:"<at least 20 characters>"}]');
        }
        continue;
      }
      const twinFile = String(comp.path || '').split('/').pop();
      const twinText = twinSources[id];
      // Inclusion = a real href/src/include/fetch reference to the twin
      // file in code/markup (not a comment/string mention), or a copy of
      // the twin in the tree whose content matches the catalogue twin.
      const refRe = new RegExp(
        '\\b(?:href|src|data-include|include)\\s*=\\s*["\'][^"\']*' + escapeRe(twinFile) + '["\']' +
        '|\\b(?:fetch|import)\\s*\\(\\s*["\'][^"\']*' + escapeRe(twinFile) + '["\']', 'i');
      const referenced = twinFile && fileList.some((f) => {
        const m = f.lex.code.match(refRe);
        return m && !f.lex.insideString(m.index);
      });
      const copied = twinFile && typeof twinText === 'string' && fileList.some((f) =>
        f.path.split('/').pop() === twinFile &&
        contentSimilarity(f.text, twinText) >= 0.6);
      if (!referenced && !copied) {
        missing.push(id);
        failures.push('component-plan: planned vanilla twin "' + id + '" (' + twinFile +
          ') is not included in the built tree — no link/script/iframe/include reference to ' +
          twinFile + ' and no content-matching copy of it in the target tree ' +
          '(a filename mention in a comment/string, or a dummy namesake file, is not evidence)');
        continue;
      }
      if (typeof twinText === 'string' && /<script[\s>]/i.test(lexedText(twinText).masked) && !hasBehaviour) {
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
      // real `// catalogue-id: <id>` header comment, imported by a screen
      // and RENDERED there, plus testID="component:<id>" marker (checked
      // as built marker by evaluateComponentPlan).
      const portFiles = fileList.filter((f) =>
        /(^|\/)components\/native\//.test(f.path.replace(/\\/g, '/'))
        && f.lex.commentSpans.some((c) => c.start < 2000 &&
          new RegExp('catalogue-id:\\s*' + escapeRe(id) + '\\b').test(c.text)));
      if (!portFiles.length) {
        missing.push(id);
        failures.push('component-plan: planned component "' + id + '" has no native port for stack "expo" — the catalogue is web code and cannot be imported into React Native; port the pattern clean-room into components/native/ with a "// catalogue-id: ' + id + '" header, import it from a screen, and mark its root testID="component:' + id + '"');
        continue;
      }
      const portNames = portFiles.map((f) => f.path.split('/').pop().replace(/\.[^.]+$/, ''));
      let imported = false;
      for (const file of fileList) {
        if (/(^|\/)components\/native\//.test(file.path.replace(/\\/g, '/'))) continue;
        for (const stmt of file.statements) {
          if (stmt.kind === 'reexport' || stmt.kind === 'side-effect') continue;
          const base = stmt.specifier.split('/').pop().replace(/\.[^.]+$/, '');
          if (!portNames.includes(base)) continue;
          if (!/(^|\/)native\//.test(stmt.specifier) && !stmt.specifier.includes('components/native')) continue;
          const resolved = resolveSpecifierFile(file.path, stmt.specifier, fileList);
          if (resolved && !portFiles.includes(resolved)) continue;
          if (!stmt.bindingDetails.some((d) => bindingRendered(file.lex.masked, d, comp))) continue;
          imported = true;
          break;
        }
        if (imported) break;
      }
      if (!imported) {
        missing.push(id);
        failures.push('component-plan: native port for "' + id + '" exists in components/native/ but no screen imports and renders it — an unused or merely-mentioned port is not evidence');
        continue;
      }
      verified.push(id);
      continue;
    }

    // Framework stacks: an actual import must resolve to the catalogue
    // library path (or a content-verified copy) AND its binding must be
    // rendered in app source. Evidence must come from APP source, not
    // the library itself: a synced-but-unused library (barrel
    // re-exports, sibling imports inside components/library or
    // components-library) is not usage.
    let found = null;
    let sawImportNotRendered = false;
    let sawNamesake = false;
    for (const file of fileList) {
      if (/(^|\/)(components\/library|components-library)\//.test(file.path.replace(/\\/g, '/'))) continue;
      for (const stmt of file.statements) {
        if (stmt.kind === 'reexport' || stmt.kind === 'side-effect') continue;
        const libraryPath = specifierMatchesComponent(stmt.specifier, comp);
        const catalogueText = catalogueContents[id];
        let contentVerified = false;
        if (!libraryPath || typeof catalogueText === 'string') {
          const resolved = resolveSpecifierFile(file.path, stmt.specifier, fileList);
          if (resolved && typeof catalogueText === 'string') {
            const sim = contentSimilarity(resolved.text, catalogueText);
            if (libraryPath && sim < 0.45) { sawNamesake = true; continue; }
            if (!libraryPath && sim >= 0.6) contentVerified = true;
          }
        }
        if (!libraryPath && !contentVerified) continue;
        const ext = specExt(stmt.specifier);
        if (resolvedStack === 'vue' && ext !== 'vue') continue;
        if (resolvedStack === 'svelte' && ext !== 'svelte') continue;
        if ((resolvedStack === 'react-tailwind' || resolvedStack === 'nextjs') &&
            ext && !['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'mts', 'cts'].includes(ext)) continue;
        if (resolvedStack === 'astro') {
          const nativeAstro = ext === 'astro' || (!ext && /\.astro$/i.test(comp.path || ''));
          if (!nativeAstro) {
            const island = stmt.bindingDetails.some((d) =>
              new RegExp('<' + escapeRe(d.name) + '\\b[^>]*\\bclient:(load|idle|visible|media|only)\\b')
                .test(file.lex.masked));
            if (!island) continue;
          }
        }
        if (!stmt.bindingDetails.some((d) => bindingRendered(file.lex.masked, d, comp))) {
          sawImportNotRendered = true;
          continue;
        }
        found = { file, stmt };
        break;
      }
      if (found) break;
    }

    if (!found) {
      missing.push(id);
      const hint = resolvedStack === 'vue'
        ? 'import the .vue adapter/port file for it from the library path and render it'
        : resolvedStack === 'svelte'
          ? 'import the .svelte adapter/port file for it from the library path and render it'
          : resolvedStack === 'astro'
            ? 'import it as a native .astro component or as a React island rendered with a client:* directive'
            : 'import it from its catalogue library path (components/library/<suite>/<File> or components-library/<suite>/<File>) and render the binding';
      failures.push('component-plan: planned component "' + id + '" has no import rendered in the scanned ' +
        'source for stack "' + resolvedStack + '" — a data-component marker alone is not evidence' +
        (sawNamesake
          ? '; a file at the library path does not match the catalogue component content (dummy namesake)'
          : sawImportNotRendered
            ? '; it is imported but the binding is never rendered (dead import / mention in a string or comment)'
            : '') +
        '; ' + hint);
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
  twinSources = {}, catalogueContents = {}, concept = null, project = null, conceptBuilds = null,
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

  if (plannedU.length && catalogueReadable === false &&
      (sourceFiles === null || sourceFiles === undefined)) {
    failures.push('component-plan: catalogue unreadable — planned ids cannot be verified ' +
      '(FAIL by default, not a marker-only pass)');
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
      catalogueContents,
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

// Deterministic static verify — no script execution, no DOM.
// Divergence from kit verification/verify.mjs: that gate drives
// Playwright/Chromium + vendored axe against a live URL. This service
// is Node-stdlib-only on a shared VM, so it statically analyses the
// submitted HTML/CSS and reports axe as incomplete (never pass).
export const CHECKS = ['contrast', 'labels', 'duplication', 'orphans', 'slop', 'geometry', 'axe'];
const DEDUCT = { critical: 25, high: 15, medium: 8, low: 3 };
// Resource caps (group C): hostile HTML/CSS must not turn the static
// analyser quadratic or unbounded. Exceeding a hard cap is a 413, never a
// silent pass; findings truncation marks the verdict incomplete.
export const VERIFY_LIMITS = {
  maxHtmlBytes: 1000000, maxCssBytes: 262144, maxNodes: 20000, maxDepth: 256,
  maxFindings: 500, maxCssRules: 5000, maxAttrsPerTag: 200, maxAttrValue: 4096,
  maxTextSample: 10000,
};
const tooComplex = (msg) => { const e = new Error(msg); e.code = 'too_large'; e.status = 413; return e; };

const NAMED = { white: [255,255,255], black: [0,0,0], red: [255,0,0], green: [0,128,0], blue: [0,0,255], gray: [128,128,128], grey: [128,128,128], silver: [192,192,192], whitesmoke: [245,245,245], snow: [255,250,250], ivory: [255,255,240], beige: [245,245,220], lightgray: [211,211,211], lightgrey: [211,211,211], darkgray: [169,169,169], transparent: null };
export function parseColor(raw, vars = {}) {
  if (!raw) return null;
  let s = String(raw).trim().toLowerCase();
  const varM = s.match(/^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/);
  if (varM) return vars[varM[1]] ? parseColor(vars[varM[1]], vars) : null;
  if (s in NAMED) return NAMED[s];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let hex = m[1];
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map(c => c + c).join('');
    if (hex.length >= 6) return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
    return null;
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  if (m) return [1, 2, 3].map(i => Math.min(255, Math.round(parseFloat(m[i]))));
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%/);
  if (m) {
    const h = parseFloat(m[1]) / 360, sat = parseFloat(m[2]) / 100, l = parseFloat(m[3]) / 100;
    const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1/6) return p + (q - p) * 6 * t; if (t < 1/2) return q; if (t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; };
    if (sat === 0) return [l, l, l].map(v => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
    return [f(p, q, h + 1/3), f(p, q, h), f(p, q, h - 1/3)].map(v => Math.round(v * 255));
  }
  m = s.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/);
  if (m) { // approximate via lightness only when chroma is low; else treat L as luminance proxy
    let L = parseFloat(m[1]); if (L > 1) L /= 100;
    const g = Math.round(Math.pow(L, 1 / 2.2) * 255);
    return [g, g, g];
  }
  return null;
}
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
  .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrastRatio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// --- tiny HTML tokenizer (tags, attrs, text) ---
// Linear indexOf scanner, NOT a global regex: the old regex was quadratic
// on unterminated tags/comments ("<div" x 200k rescanned to EOF per '<').
export function tokenize(html, limits = VERIFY_LIMITS) {
  const nodes = []; const stack = [];
  let maxDepth = 0;
  const voidTags = new Set(['img','input','br','hr','meta','link','source','area','base','col','embed','track','wbr']);
  const pushText = (raw, index) => {
    const text = raw.replace(/\s+/g, ' ').trim().slice(0, limits.maxTextSample);
    if (!text) return;
    if (nodes.length >= limits.maxNodes) throw tooComplex(`html exceeds ${limits.maxNodes} node cap`);
    nodes.push({ type: 'text', text, parent: stack[stack.length - 1] || null, index, depth: stack.length });
  };
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt === -1) { pushText(html.slice(i), i); break; }
    if (lt > i) pushText(html.slice(i, lt), i);
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    const next = html[lt + 1] || '';
    const isTag = /[a-zA-Z]/.test(next) || (next === '/' && /[a-zA-Z]/.test(html[lt + 2] || '')) || next === '!';
    if (!isTag) { pushText('<', lt); i = lt + 1; continue; }
    const gt = html.indexOf('>', lt + 1);
    if (gt === -1) { pushText(html.slice(lt), lt); break; } // unterminated tail = text
    if (gt - lt > 65536) throw tooComplex('html tag exceeds 65536 byte cap');
    const tok = html.slice(lt, gt + 1);
    i = gt + 1;
    if (tok.startsWith('<!')) continue; // doctype / declarations
    const close = tok.startsWith('</');
    const name = (tok.match(/^<\/?([a-zA-Z][\w-]*)/) || [])[1]?.toLowerCase();
    if (!name) continue;
    if (close) { for (let j = stack.length - 1; j >= 0; j--) if (stack[j].tag === name) { stack.length = j; break; } continue; }
    if (nodes.length >= limits.maxNodes) throw tooComplex(`html exceeds ${limits.maxNodes} node cap`);
    const attrs = {};
    let attrCount = 0;
    for (const am of tok.matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      if (++attrCount > limits.maxAttrsPerTag) throw tooComplex(`html tag exceeds ${limits.maxAttrsPerTag} attribute cap`);
      if (am[1].toLowerCase() !== name) attrs[am[1].toLowerCase()] = String(am[2] ?? am[3] ?? am[4] ?? '').slice(0, limits.maxAttrValue);
    }
    const node = { type: 'el', tag: name, attrs, parent: stack[stack.length - 1] || null, children: [], index: lt, depth: stack.length };
    if (node.parent) node.parent.children.push(node);
    nodes.push(node);
    if (!voidTags.has(name) && !tok.endsWith('/>')) {
      stack.push(node);
      if (stack.length > limits.maxDepth) throw tooComplex(`html exceeds ${limits.maxDepth} nesting-depth cap`);
      if (stack.length > maxDepth) maxDepth = stack.length;
    }
  }
  nodes.maxDepth = maxDepth;
  return nodes;
}
const styleDecls = (s = '') => Object.fromEntries(s.split(';').map(d => d.split(':').map(x => x?.trim().toLowerCase())).filter(p => p.length === 2 && p[0]));
const locPart = (v) => String(v).replace(/[^\w-]/g, '').slice(0, 64);
const loc = (n) => n.attrs?.id ? `${n.tag}#${locPart(n.attrs.id)}` : n.attrs?.class ? `${n.tag}.${locPart(n.attrs.class.split(/\s+/)[0])}` : n.tag;

function cssRules(css) {
  // Linear scan (the regex form is quadratic on brace-free CSS).
  const vars = {}; const rules = [];
  let i = 0;
  while (i < css.length && rules.length < VERIFY_LIMITS.maxCssRules) {
    const open = css.indexOf('{', i);
    if (open === -1) break;
    const close = css.indexOf('}', open + 1);
    if (close === -1) break;
    const nested = css.indexOf('{', open + 1);
    if (nested !== -1 && nested < close) { i = nested; continue; } // skip outer wrapper (@media)
    const sel = css.slice(i, open).trim().slice(0, 512);
    const decls = styleDecls(css.slice(open + 1, close).slice(0, 65536));
    if (sel === ':root' || sel === 'html') {
      for (const [k, v] of Object.entries(decls)) if (k.startsWith('--') && Object.keys(vars).length < 1000) vars[k] = v;
    }
    if (sel) rules.push({ sel, decls });
    i = close + 1;
  }
  return { vars, rules };
}

export function verifyHtml({ html, css = '', checks }) {
  if (typeof html !== 'string') { const e = new Error('html (string) is required'); e.code = 'validation'; e.status = 400; throw e; }
  if (typeof css !== 'string') { const e = new Error('css must be a string'); e.code = 'validation'; e.status = 400; throw e; }
  if (Buffer.byteLength(html) > VERIFY_LIMITS.maxHtmlBytes) throw tooComplex(`html exceeds ${VERIFY_LIMITS.maxHtmlBytes} byte cap`);
  if (Buffer.byteLength(css) > VERIFY_LIMITS.maxCssBytes) throw tooComplex(`css exceeds ${VERIFY_LIMITS.maxCssBytes} byte cap`);
  if (checks !== undefined && !Array.isArray(checks)) { const e = new Error('checks must be an array'); e.code = 'validation'; e.status = 400; throw e; }
  if (checks && checks.length > CHECKS.length * 4) { const e = new Error('checks list too long'); e.code = 'validation'; e.status = 400; throw e; }
  // Dedupe requested checks (duplicates must not double-count findings).
  const requested = checks?.length ? [...new Set(checks)] : [...CHECKS];
  const unknown = requested.filter(c => typeof c !== 'string' || !CHECKS.includes(c));
  if (unknown.length) { const e = new Error(`unknown check(s); valid: ${CHECKS.join(', ')}`); e.code = 'validation'; e.status = 400; throw e; }
  const findings = []; const incomplete = [];
  const findingByKey = new Map();
  let findingsTruncated = false;
  const add = (rule, severity, location, message, fix_hint) => {
    const key = rule + '|' + severity + '|' + location + '|' + message;
    const existing = findingByKey.get(key);
    if (existing) { existing.count++; return; }
    if (findings.length >= VERIFY_LIMITS.maxFindings) { findingsTruncated = true; return; }
    const finding = { rule, severity, location, message: String(message).slice(0, 500), fix_hint, count: 1 };
    findingByKey.set(key, finding);
    findings.push(finding);
  };

  const styleParts = [];
  {
    const lowerHtml = html.toLowerCase();
    let pos = 0, total = 0;
    while (total < VERIFY_LIMITS.maxCssBytes) {
      const open = lowerHtml.indexOf('<style', pos);
      if (open === -1) break;
      const gt = lowerHtml.indexOf('>', open);
      if (gt === -1) break;
      const close = lowerHtml.indexOf('</style', gt + 1);
      if (close === -1) break;
      const part = html.slice(gt + 1, close);
      styleParts.push(part.slice(0, VERIFY_LIMITS.maxCssBytes - total));
      total += part.length;
      pos = close + 8;
    }
  }
  const styleText = styleParts.join('\n') + '\n' + css;
  const { vars, rules } = cssRules(styleText);
  const nodes = tokenize(html);
  const els = nodes.filter(n => n.type === 'el');
  const texts = nodes.filter(n => n.type === 'text');
  const classDecls = {};
  for (const r of rules) { const cm = r.sel.match(/^\.([\w-]+)$/); if (cm) classDecls[cm[1]] = { ...classDecls[cm[1]], ...r.decls }; }
  // Linear inner-text: one reverse pass propagating a capped sample and a
  // has-text flag from each node to its parent (children precede parents in
  // reverse document order). The old ancestor-walk per text node was
  // O(texts x depth) with unbounded string copying.
  const innerText = new Map(); const hasText = new Map();
  for (let i = nodes.length - 1; i >= 0; i--) {
    const n = nodes[i];
    const own = n.type === 'text' ? n.text : (innerText.get(n) || '');
    if (!n.parent) continue;
    if (own) {
      hasText.set(n.parent, true);
      const prev = innerText.get(n.parent) || '';
      if (prev.length < 200) innerText.set(n.parent, (prev + ' ' + own).slice(0, 200));
    }
  }
  const declsCache = new Map();
  const EMPTY_DECLS = Object.freeze({});
  const declsOf = (n) => {
    let d = declsCache.get(n);
    if (d) return d;
    if (!n.attrs.class && !n.attrs.style) { declsCache.set(n, EMPTY_DECLS); return EMPTY_DECLS; }
    d = {};
    for (const c of (n.attrs.class || '').split(/\s+/).slice(0, 64)) if (classDecls[c]) d = { ...d, ...classDecls[c] };
    if (n.attrs.style) d = { ...d, ...styleDecls(n.attrs.style) };
    declsCache.set(n, d);
    return d;
  };
  const inherited = (cache, pick, fallback) => (n) => {
    if (cache.has(n)) return cache.get(n);
    const path = [];
    let cur = n, result = fallback;
    while (cur) {
      if (cache.has(cur)) { result = cache.get(cur); break; }
      path.push(cur);
      const c = pick(cur);
      if (c) { result = c; break; }
      cur = cur.parent;
    }
    for (const p of path) cache.set(p, result);
    return result;
  };
  const bgOf = inherited(new Map(), (cur) => { const d = declsOf(cur); return parseColor(d['background-color'] || (d.background || '').split(/\s+/)[0], vars); }, [255, 255, 255]);
  const fgOf = inherited(new Map(), (cur) => parseColor(declsOf(cur).color, vars), [0, 0, 0]);

  if (requested.includes('contrast')) {
    const seen = new Set(); let pairs = 0;
    for (const t of texts) {
      if (!t.parent || ['script', 'style', 'title'].includes(t.parent.tag)) continue;
      const fg = fgOf(t.parent), bg = bgOf(t.parent);
      const key = fg.join() + '|' + bg.join() + '|' + loc(t.parent);
      if (seen.has(key)) continue; seen.add(key); pairs++;
      const ratio = contrastRatio(fg, bg);
      const d = declsOf(t.parent);
      const size = parseFloat(d['font-size']) || 16;
      const large = size >= 24 || (size >= 19 && (parseInt(d['font-weight']) >= 700 || d['font-weight'] === 'bold'));
      const floor = large ? 3 : 4.5;
      if (ratio < floor) add('contrast', ratio < 2 ? 'critical' : 'high', loc(t.parent),
        `text "${t.text.slice(0, 40)}" contrast ${ratio.toFixed(2)}:1 is below WCAG AA ${floor}:1 (fg rgb(${fg}) on bg rgb(${bg}))`,
        'Darken the text or the background until the pair reaches 4.5:1 (3:1 for large text); use semantic tokens, not raw light colours on light surfaces.');
    }
    if (pairs === 0) incomplete.push('contrast:no-text-pairs-found');
  }
  if (requested.includes('labels')) {
    const labelFors = new Set(els.filter(e => e.tag === 'label' && e.attrs.for).map(e => e.attrs.for));
    for (const e of els) {
      if (e.tag === 'img' && !('alt' in e.attrs)) add('labels', 'high', loc(e), 'img has no alt attribute', 'Add descriptive alt, or alt="" only if purely decorative.');
      if (['input', 'select', 'textarea'].includes(e.tag) && !['hidden', 'submit', 'button'].includes(e.attrs.type || '')) {
        const labelled = (e.attrs.id && labelFors.has(e.attrs.id)) || e.attrs['aria-label'] || e.attrs['aria-labelledby'];
        if (!labelled) add('labels', 'high', loc(e), `${e.tag} has no associated label (placeholder is not a label)`, 'Pair a <label for> with the control id, or add aria-label.');
      }
      if (e.tag === 'button' || (e.tag === 'a' && e.attrs.href)) {
        if (!hasText.get(e) && !e.attrs['aria-label'] && !e.attrs.title) add('labels', 'medium', loc(e), `${e.tag} has no accessible name (no text, aria-label or title)`, 'Give it visible text or an aria-label naming the action.');
      }
    }
    if (!els.some(e => e.attrs.lang) && els.some(e => e.tag === 'html')) add('labels', 'low', 'html', 'html element has no lang attribute', 'Add lang="en" (or the page language).');
  }
  if (requested.includes('duplication')) {
    const counts = new Map();
    for (const t of texts) if (t.text.length >= 40) counts.set(t.text, (counts.get(t.text) || 0) + 1);
    for (const [text, n] of counts) if (n >= 3) add('duplication', 'medium', 'document', `identical text block repeated ${n} times: "${text.slice(0, 60)}…"`, 'Replace repeated filler with distinct, real content per item (content packs / facts ledger).');
    const blockCounts = new Map();
    const directText = new Map(); // one pass: parent -> capped direct text
    for (const t of texts) {
      if (!t.parent) continue;
      const prev = directText.get(t.parent) || '';
      if (prev.length < 1000) directText.set(t.parent, (prev + ' ' + t.text).slice(0, 1000));
    }
    for (const e of els) {
      const inner = (directText.get(e) || '').trim();
      if (inner.length >= 25) { const k = e.tag + '|' + inner; blockCounts.set(k, (blockCounts.get(k) || 0) + 1); }
    }
    for (const [k, n] of blockCounts) if (n >= 4) add('duplication', 'low', k.split('|')[0], `${n} identical <${k.split('|')[0]}> blocks with the same text`, 'Vary card/row content; identical blocks read as placeholder data.');
  }
  if (requested.includes('orphans')) {
    for (const e of els) {
      const d = declsOf(e);
      let cols = null;
      const gtc = d['grid-template-columns'] || '';
      const rep = gtc.match(/repeat\(\s*(\d+)/);
      if (rep) cols = parseInt(rep[1]);
      else if (gtc) cols = gtc.split(/\s+/).filter(Boolean).length;
      const tw = (e.attrs.class || '').match(/\bgrid-cols-(\d+)\b/);
      if (!cols && tw) cols = parseInt(tw[1]);
      const isGrid = d.display === 'grid' || /\bgrid\b/.test(e.attrs.class || '');
      if (isGrid && cols > 1 && e.children.length > cols && e.children.length % cols === 1) {
        add('orphans', 'medium', loc(e), `grid has ${e.children.length} children in ${cols} columns — last row is a single orphan`, 'Add/remove an item, span the last item, or change column count so the last row is balanced.');
      }
    }
  }
  if (requested.includes('slop')) {
    const body = texts.map(t => t.text).join(' ');
    const pats = [
      [/lorem ipsum/i, 'lorem ipsum placeholder text'], [/example\.com/i, 'example.com placeholder domain'],
      [/\bTODO\b|FIXME/, 'TODO/FIXME marker in rendered text'], [/your (text|content|headline) here/i, '"your text here" placeholder'],
      [/placeholder (text|image|content)/i, 'placeholder copy'], [/\bJohn Doe\b|\bJane Doe\b/, 'stock placeholder name'],
    ];
    for (const [re, what] of pats) if (re.test(body) || re.test(html)) add('slop', 'high', 'document', `slop: ${what}`, 'Replace with real, grounded content (facts ledger); assumed content must be badged.');
    const dead = els.filter(e => e.tag === 'a' && (e.attrs.href === '#' || e.attrs.href === ''));
    if (dead.length) add('slop', 'medium', 'a', `${dead.length} dead anchor(s) with href="#"`, 'Link to a real route/section or use a button for actions.');
  }
  if (requested.includes('geometry')) {
    for (const e of els) {
      const d = declsOf(e);
      for (const prop of ['width', 'min-width']) {
        const v = parseFloat(d[prop]);
        if (d[prop]?.endsWith('px') && v > 480) add('geometry', 'medium', loc(e), `fixed ${prop}:${d[prop]} risks horizontal overflow on mobile`, 'Use max-width + fluid width (%, min(), clamp()) instead of a fixed pixel width.');
      }
      if (['button', 'a', 'input'].includes(e.tag)) {
        const h = parseFloat(d.height), w = parseFloat(d.width);
        if ((d.height?.endsWith('px') && h < 40) || (d.width?.endsWith('px') && w < 40 && d.height?.endsWith('px') && h < 40))
          add('geometry', 'low', loc(e), `tap target ${d.width || '?'}x${d.height || '?'} is under 40px`, 'Make interactive targets at least 40x40px (44px preferred on touch).');
      }
    }
  }
  if (requested.includes('axe')) incomplete.push('axe');

  if (findingsTruncated) incomplete.push('findings-truncated');
  const subscores = {};
  for (const c of requested) {
    if (c === 'axe') { subscores[c] = null; continue; }
    subscores[c] = Math.max(0, 100 - findings.filter(f => f.rule === c).reduce((a, f) => a + DEDUCT[f.severity], 0));
  }
  const completed = Object.values(subscores).filter(v => v !== null);
  const score = completed.length ? Math.round(completed.reduce((a, b) => a + b, 0) / completed.length) : null;
  const blocking = findings.some(f => f.severity === 'critical' || f.severity === 'high');
  return {
    score, subscores, findings, incomplete, checks: requested,
    audit: { nodes: nodes.length, max_depth: nodes.maxDepth ?? 0, findings_truncated: findingsTruncated },
    verdict: incomplete.length ? 'incomplete' : (blocking || score < 80 ? 'fail' : 'pass'),
    note: 'Static deterministic checks only; incomplete checks never count as pass. Full gate = kit verification/verify.mjs (Playwright + vendored axe) against a live URL.',
  };
}

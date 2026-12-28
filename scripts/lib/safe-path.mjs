// safe-path.mjs — shared security helpers for harness scripts (group B).
// Containment + symlink rejection, URL private-host guard, bounded fetch,
// child-env allowlist, redaction, escaping. Zero dependencies.
// NOTE: hostname checks are lexical (no DNS resolution), so a public name
// that resolves to a private address (DNS rebinding) is not caught here;
// callers that fetch user URLs also cap time/size and never send secrets.

import { existsSync, lstatSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { isIP } from 'node:net';

// ---------- path containment + symlink rejection ----------
// Resolve `parts` under `base`. Throws if the result escapes base, or if
// any existing component below base (including the leaf) is a symlink.
// Missing trailing components are allowed (for write targets) as long as
// every existing ancestor passes. Base itself is realpath'd, so a symlinked
// project root the user explicitly pointed at still works.
export function containedPath(base, ...parts) {
  const baseReal = existsSync(base) ? realpathSync(base) : resolve(base);
  const target = resolve(baseReal, ...parts.map(String));
  const rel = relative(baseReal, target);
  if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) {
    throw new Error(`path escapes its base directory: ${parts.join('/')} (base ${baseReal})`);
  }
  if (rel) {
    let cur = baseReal;
    for (const seg of rel.split(sep)) {
      cur = join(cur, seg);
      let st;
      try { st = lstatSync(cur); } catch { break; } // missing leaf/ancestor: rest cannot be symlinks yet
      if (st.isSymbolicLink()) throw new Error(`refusing to follow symlink inside base: ${relative(baseReal, cur)}`);
    }
  }
  return target;
}
// True when `target` (already absolute) is inside `base` with no symlinked
// component below base. Never throws.
export function isContained(base, target) {
  try {
    const baseReal = existsSync(base) ? realpathSync(base) : resolve(base);
    const rel = relative(baseReal, resolve(target));
    if (!rel || rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return rel === '';
    containedPath(baseReal, rel);
    return true;
  } catch { return false; }
}

// ---------- escaping / text hygiene ----------
export const escapeXml = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// Collapse ALL whitespace (incl. newlines/tabs) to single spaces; strip
// control chars. Use for any untrusted field embedded in a line-oriented file.
export const collapseText = (s, max = 0) => {
  let out = String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (max && out.length > max) out = out.slice(0, max - 1).trimEnd() + '…';
  return out;
};
// Font family allowlist shape: letters/digits/space/hyphen only, sane length.
export const sanitizeFontFamily = (s) => {
  const v = collapseText(s, 60);
  return /^[A-Za-z0-9][A-Za-z0-9 -]*$/.test(v) ? v : null;
};
export const isSlug = (s) => typeof s === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s.length <= 80;

// Redact secret-shaped substrings from an error/message before printing.
export function redactSecrets(text) {
  return String(text ?? '')
    .replace(/([?&](?:key|api[_-]?key|access[_-]?token|token|secret|password)=)[^&\s"']+/gi, '$1<redacted>')
    .replace(/\b(Bearer|Key)\s+[A-Za-z0-9._~+/=-]{8,}/g, '$1 <redacted>')
    .replace(/\b(?:sk|rk|pk)-[A-Za-z0-9_-]{8,}\b/g, '<redacted>')
    .replace(/\bAIza[A-Za-z0-9_-]{10,}\b/g, '<redacted>')
    .replace(/\bgh[pousr]_[A-Za-z0-9]{8,}\b/g, '<redacted>')
    .replace(/\b(?:AKIA|ASIA)[A-Z0-9]{12,}\b/g, '<redacted>');
}
export const secretShape = (s) => {
  const t = String(s ?? '');
  return /(?:sk|rk)-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|(?:AKIA|ASIA)[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[A-Za-z0-9-]{10,}|\b(?:api[_-]?key|access[_-]?token|secret|password)\s*[:=]\s*\S{8,}/i.test(t);
};

// ---------- child environment allowlist ----------
// Children (roll-brief, git, Chromium) get only what they need — never the
// parent's API keys/tokens.
const BASE_ENV_KEYS = ['PATH', 'HOME', 'TMPDIR', 'TEMP', 'TMP', 'LANG', 'LC_ALL', 'TZ',
  'SystemRoot', 'windir', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'ComSpec', 'PATHEXT'];
export function childEnv(extraKeys = []) {
  const env = {};
  for (const k of [...BASE_ENV_KEYS, ...extraKeys]) if (process.env[k] !== undefined) env[k] = process.env[k];
  return env;
}
// Chromium additionally needs display/font plumbing on some platforms.
export const chromeEnv = () => childEnv(['DISPLAY', 'XAUTHORITY', 'XDG_RUNTIME_DIR', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME', 'FONTCONFIG_PATH', 'DBUS_SESSION_BUS_ADDRESS']);

// ---------- URL guard: https + no private/reserved hosts ----------
function ipv4Private([a, b]) {
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) || a >= 240;
}
export function isPrivateHost(hostname) {
  const h = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (!h || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') ||
      h.endsWith('.internal') || h.endsWith('.home.arpa')) return true;
  const kind = isIP(h);
  if (kind === 4) return ipv4Private(h.split('.').map(Number));
  if (kind === 6) {
    if (h === '::1' || h === '::') return true;
    if (/^fe[89ab]/.test(h) || /^f[cd]/.test(h) || /^ff/.test(h)) return true; // link-local, ULA, multicast
    const mapped = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return ipv4Private(mapped[1].split('.').map(Number));
    const mappedHex = h.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (mappedHex) {
      const hi = parseInt(mappedHex[1], 16), lo = parseInt(mappedHex[2], 16);
      return ipv4Private([hi >> 8, hi & 255, lo >> 8, lo & 255]);
    }
    // NAT64 (64:ff9b::/96, 64:ff9b:1::/48), 6to4 (2002::/16), Teredo
    // (2001::/32) and ::ffff:0:0/96 embed an IPv4 — classify the embedded
    // address; unparseable embedded forms fail closed.
    const nat64 = h.match(/^64:ff9b:(?:1:)?([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (nat64) { const hi=parseInt(nat64[1],16),lo=parseInt(nat64[2],16); return ipv4Private([hi>>8,hi&255,lo>>8,lo&255]); }
    if (/^64:ff9b:/.test(h)) return true;
    const six = h.match(/^2002:([0-9a-f]{1,4}):([0-9a-f]{1,4}):/);
    if (six) { const hi=parseInt(six[1],16),lo=parseInt(six[2],16); return ipv4Private([hi>>8,hi&255,lo>>8,lo&255]); }
    if (/^2001:0?:/.test(h) || /^2001:db8:/.test(h)) return true;
    const mapped0 = h.match(/^::ffff:0:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (mapped0) { const hi=parseInt(mapped0[1],16),lo=parseInt(mapped0[2],16); return ipv4Private([hi>>8,hi&255,lo>>8,lo&255]); }
    return false;
  }
  // Bare intranet names (no dot) are not public hosts.
  return !h.includes('.');
}
// Throws unless url is https (http only with allowPrivate) on a public host
// (private hosts only with allowPrivate) with no embedded credentials.
export function assertSafeUrl(raw, { allowPrivate = false, label = 'URL' } = {}) {
  let u;
  try { u = new URL(String(raw)); } catch { throw new Error(`${label} is not a valid URL: ${redactSecrets(raw)}`); }
  if (u.username || u.password) throw new Error(`${label} must not embed credentials`);
  if (u.protocol !== 'https:' && !(allowPrivate && u.protocol === 'http:')) {
    throw new Error(`${label} must be https://${allowPrivate ? ' (or http:// with --allow-private)' : ''}: got ${u.protocol}//${u.host}`);
  }
  if (!allowPrivate && u.port && u.port !== '443') throw new Error(`${label}: non-443 port refused`);
  if (!allowPrivate && isPrivateHost(u.hostname)) {
    throw new Error(`${label} host ${u.hostname} is private/local — refused (pass --allow-private only for a target you own)`);
  }
  return u;
}

// ---------- bounded fetch ----------
// Timeout + response-size cap + per-redirect URL re-validation. Returns
// { status, headers, body: Buffer }. Throws redacted errors.
export async function fetchBounded(rawUrl, opts = {}, { timeoutMs = 60000, maxBytes = 25 * 1024 * 1024, allowPrivate = false, label = 'fetch' } = {}) {
  let url = assertSafeUrl(rawUrl, { allowPrivate, label });
  for (let hop = 0; hop <= 3; hop++) {
    let res;
    try {
      res = await fetch(url, { ...opts, redirect: 'manual', signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      throw new Error(`${label} request failed: ${redactSecrets(e?.name === 'TimeoutError' ? `timed out after ${timeoutMs}ms` : e?.message || e)}`);
    }
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const loc = res.headers.get('location');
      if (!loc || hop === 3) throw new Error(`${label}: redirect without a usable Location (status ${res.status})`);
      const nextUrl = assertSafeUrl(new URL(loc, url).href, { allowPrivate, label: `${label} redirect` });
      if (nextUrl.origin !== url.origin) {
        const headers = { ...(opts.headers || {}) };
        for (const k of Object.keys(headers)) if (/^(authorization|x-api-key|x-goog-api-key|api-key|cookie)$/i.test(k)) delete headers[k];
        opts = { ...opts, headers, body: undefined, method: (opts.method || 'GET') === 'GET' ? opts.method : 'GET' };
      }
      url = nextUrl;
      if (res.status === 303 || ((res.status === 301 || res.status === 302) && (opts.method || 'GET') === 'POST')) {
        opts = { ...opts, method: 'GET', body: undefined };
      }
      continue;
    }
    const declared = Number(res.headers.get('content-length'));
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new Error(`${label}: response declares ${declared} bytes, over the ${maxBytes}-byte cap`);
    }
    const chunks = [];
    let total = 0;
    if (res.body) {
      for await (const chunk of res.body) {
        total += chunk.length;
        if (total > maxBytes) throw new Error(`${label}: response exceeded the ${maxBytes}-byte cap`);
        chunks.push(chunk);
      }
    }
    return { status: res.status, ok: res.ok, headers: res.headers, body: Buffer.concat(chunks) };
  }
  throw new Error(`${label}: too many redirects`);
}
export const fetchJsonBounded = async (url, opts, limits) => {
  const r = await fetchBounded(url, opts, limits);
  if (!r.ok) throw new Error(`${limits?.label || 'fetch'} ${r.status}`);
  try { return JSON.parse(r.body.toString('utf8')); }
  catch { throw new Error(`${limits?.label || 'fetch'}: response was not JSON`); }
};

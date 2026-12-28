// Security primitives for harness-api: fail-closed config parsing, SSRF IP
// classification, bounded semaphores, log redaction, private tmp dirs.
// Node stdlib only. Pure except ensurePrivateTmpDir / isMainModule.
import { chmodSync, lstatSync, mkdirSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// --- Fail-closed numeric env -------------------------------------------------
// A set-but-malformed value (non-numeric, float, negative, hex, whitespace,
// out of range) is a startup error, never a silent default: a typo'd limit
// must not quietly become "unlimited" or NaN (NaN comparisons disable caps).
export function envInt(env, name, fallback, min, max) {
  const raw = env[name];
  if (raw === undefined) return fallback;
  if (!/^(0|[1-9]\d*)$/.test(raw)) {
    throw new Error(`invalid ${name}: must be an integer ${min}-${max} (value not echoed)`);
  }
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n < min || n > max) {
    throw new Error(`invalid ${name}: must be an integer ${min}-${max} (value not echoed)`);
  }
  return n;
}

export function envString(env, name, fallback) {
  const raw = env[name];
  if (raw === undefined) return fallback;
  if (typeof raw !== 'string' || !raw.trim() || /[\0\r\n]/.test(raw) || raw !== raw.trim()) {
    throw new Error(`invalid ${name}: must be a non-empty string without surrounding whitespace/control chars`);
  }
  return raw;
}

// --- API key config ----------------------------------------------------------
// HARNESS_API_KEY_HASHES="sha256hex:name,..." — strict shape per entry.
// Malformed entries, duplicate names and duplicate hashes are startup
// errors (previously malformed entries were silently dropped, and duplicate
// names shared one rate bucket / identity). Rotation uses distinct names
// (e.g. localcraft, localcraft-2) — see RUNBOOK.
const KEY_ENTRY = /^([0-9a-fA-F]{64}):([A-Za-z0-9][A-Za-z0-9._-]{0,63})$/;
export function parseKeyHashes(raw) {
  if (raw === undefined || raw === '') return [];
  if (typeof raw !== 'string') throw new Error('invalid HARNESS_API_KEY_HASHES: must be a string');
  const keys = [];
  const names = new Set();
  const hashes = new Set();
  const entries = raw.split(',');
  if (entries.length > 64) throw new Error('invalid HARNESS_API_KEY_HASHES: at most 64 keys');
  entries.forEach((entry, i) => {
    const m = KEY_ENTRY.exec(entry.trim());
    if (!m) throw new Error(`invalid HARNESS_API_KEY_HASHES entry #${i + 1}: expected <64-hex-sha256>:<name [A-Za-z0-9._-]{1,64}> (value not echoed)`);
    const hashHex = m[1].toLowerCase();
    const name = m[2];
    if (names.has(name)) throw new Error(`invalid HARNESS_API_KEY_HASHES: duplicate key name "${name}" — names must be unique (rotation: use a new name)`);
    if (hashes.has(hashHex)) throw new Error('invalid HARNESS_API_KEY_HASHES: duplicate key hash');
    names.add(name);
    hashes.add(hashHex);
    keys.push({ hash: Buffer.from(hashHex, 'hex'), hashHex, name, fingerprint: hashHex.slice(0, 12) });
  });
  return keys;
}

// --- IP classification (SSRF guard) ------------------------------------------
// isPublicIp is true only for globally routable unicast addresses.
// Everything else — private, loopback, link-local, CGNAT, documentation,
// benchmarking, multicast, reserved, and translation wrappers (IPv4-mapped,
// NAT64, 6to4, Teredo) whose embedded IPv4 is non-public — is false.
// Unparseable input is false (fail closed).
export function parseIPv4(ip) {
  if (typeof ip !== 'string') return null;
  const parts = ip.split('.');
  if (parts.length !== 4) return null;
  const out = [];
  for (const p of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(p)) return null; // no octal/hex/leading-zero forms
    const n = Number(p);
    if (n > 255) return null;
    out.push(n);
  }
  return out;
}

export function parseIPv6(ip) {
  if (typeof ip !== 'string') return null;
  let s = ip.trim().toLowerCase();
  if (s.startsWith('[') && s.endsWith(']')) s = s.slice(1, -1); // bracket literal
  if (!s || s.includes('%')) return null; // zone ids rejected
  // Embedded IPv4 tail (::ffff:127.0.0.1) -> two 16-bit groups.
  const v4 = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) {
    const b = parseIPv4(v4[1]);
    if (!b) return null;
    const hi = ((b[0] << 8) | b[1]).toString(16);
    const lo = ((b[2] << 8) | b[3]).toString(16);
    s = s.slice(0, -v4[1].length) + hi + ':' + lo;
    if (s.endsWith('::' + hi + ':' + lo) === false && s.includes(':::')) return null;
  }
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const parseGroups = (part) => {
    if (part === '') return [];
    const groups = part.split(':');
    const out = [];
    for (const g of groups) {
      if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
      out.push(parseInt(g, 16));
    }
    return out;
  };
  let groups;
  if (halves.length === 2) {
    const left = parseGroups(halves[0]);
    const right = parseGroups(halves[1]);
    if (!left || !right || left.length + right.length > 7) return null;
    groups = [...left, ...Array(8 - left.length - right.length).fill(0), ...right];
  } else {
    groups = parseGroups(s);
    if (!groups || groups.length !== 8) return null;
  }
  const bytes = [];
  for (const g of groups) bytes.push(g >> 8, g & 0xff);
  return bytes;
}

const V4_NON_PUBLIC = [
  [0x00000000, 8],   // 0.0.0.0/8 "this host"
  [0x0a000000, 8],   // 10/8 private
  [0x64400000, 10],  // 100.64/10 CGNAT shared address space
  [0x7f000000, 8],   // 127/8 loopback
  [0xa9fe0000, 16],  // 169.254/16 link-local (cloud metadata)
  [0xac100000, 12],  // 172.16/12 private
  [0xc0000000, 24],  // 192.0.0/24 IETF protocol assignments (incl. NAT64/DNS64 192.0.0.170/171)
  [0xc0000200, 24],  // 192.0.2/24 TEST-NET-1
  [0xc01fc400, 24],  // 192.31.196/24 AS112 anycast
  [0xc034c100, 24],  // 192.52.193/24 AMT anycast
  [0xc0586300, 24],  // 192.88.99/24 6to4 relay anycast (deprecated)
  [0xc0a80000, 16],  // 192.168/16 private
  [0xc0af3000, 24],  // 192.175.48/24 AS112 direct delegation
  [0xc6120000, 15],  // 198.18/15 benchmarking
  [0xc6336400, 24],  // 198.51.100/24 TEST-NET-2
  [0xcb007100, 24],  // 203.0.113/24 TEST-NET-3
  [0xe0000000, 4],   // 224/4 multicast
  [0xf0000000, 4],   // 240/4 reserved (incl. 255.255.255.255)
];
function isPublicIPv4Bytes(b) {
  const n = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
  for (const [net, bits] of V4_NON_PUBLIC) {
    const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
    if ((n & mask) === (net & mask)) return false;
  }
  return true;
}

function isPublicIPv6Bytes(b) {
  const embedded4 = (off) => isPublicIPv4Bytes(b.slice(off, off + 4));
  const prefix = (bytes, bits) => {
    for (let i = 0; i < bits; i++) {
      if (((b[i >> 3] >> (7 - (i & 7))) & 1) !== ((bytes[i >> 3] >> (7 - (i & 7))) & 1)) return false;
    }
    return true;
  };
  // IPv4-mapped ::ffff:a.b.c.d — classify the embedded address.
  if (prefix([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff], 96)) return embedded4(12);
  // IPv4-compatible ::a.b.c.d (deprecated; incl. :: and ::1) — never public.
  if (prefix([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 96)) return false;
  // NAT64 well-known 64:ff9b::/96 — classify embedded; local-use
  // 64:ff9b:1::/48 — never public.
  if (prefix([0x00, 0x64, 0xff, 0x9b, 0, 0, 0, 0, 0, 0, 0, 0], 96)) return embedded4(12);
  if (prefix([0x00, 0x64, 0xff, 0x9b, 0x00, 0x01], 48)) return false;
  // 6to4 2002::/16 — embedded IPv4 in bytes 2..5 decides.
  if (b[0] === 0x20 && b[1] === 0x02) return embedded4(2);
  // Global unicast is 2000::/3; everything outside (ULA fc00::/7,
  // link-local fe80::/10, multicast ff00::/8, discard 100::/64, SRv6
  // 5f00::/16, ...) is not public.
  if ((b[0] & 0xe0) !== 0x20) return false;
  // Special-purpose inside 2000::/3:
  if (prefix([0x20, 0x01, 0x00, 0x00], 23)) return false; // 2001::/23 IETF special (Teredo 2001::/32, benchmarking, AMT, AS112, ORCHID, ...)
  if (prefix([0x20, 0x01, 0x0d, 0xb8], 32)) return false; // 2001:db8::/32 documentation
  if (prefix([0x3f, 0xff], 20)) return false;             // 3fff::/20 documentation
  return true;
}

export function isPublicIp(ip) {
  const v4 = parseIPv4(ip);
  if (v4) return isPublicIPv4Bytes(v4);
  const v6 = parseIPv6(ip);
  if (v6) return isPublicIPv6Bytes(v6);
  return false;
}
export const isPrivateIp = (ip) => !isPublicIp(ip);

// --- Bounded semaphore -------------------------------------------------------
// Concurrency cap + bounded queue + queue timeout. Queue overflow and
// timeout both reject 429 (busy) — waiters never accumulate unboundedly.
export class BusyError extends Error {
  constructor(message, retryAfterSec = 1) {
    super(message);
    this.status = 429;
    this.code = 'busy';
    this.retryAfterSec = Math.max(1, Math.ceil(retryAfterSec));
  }
}
export class Semaphore {
  constructor({ concurrency, queueMax, queueTimeoutMs, name = 'operation' }) {
    this.concurrency = concurrency;
    this.queueMax = queueMax;
    this.queueTimeoutMs = queueTimeoutMs;
    this.name = name;
    this.active = 0;
    this.waiters = [];
  }
  acquire() {
    if (this.active < this.concurrency) { this.active++; return Promise.resolve(); }
    if (this.waiters.length >= this.queueMax) {
      return Promise.reject(new BusyError(`${this.name} queue full; retry shortly`, 1));
    }
    return new Promise((resolve, reject) => {
      const w = {
        resolve,
        timer: setTimeout(() => {
          const i = this.waiters.indexOf(w);
          if (i >= 0) this.waiters.splice(i, 1);
          reject(new BusyError(`${this.name} concurrency cap reached; retry shortly`, 1));
        }, this.queueTimeoutMs),
      };
      if (w.timer.unref) w.timer.unref();
      this.waiters.push(w);
    });
  }
  release() {
    const w = this.waiters.shift();
    if (w) { clearTimeout(w.timer); w.resolve(); } // slot transfers, active unchanged
    else if (this.active > 0) this.active--;
  }
  async run(fn) {
    await this.acquire();
    try { return await fn(); } finally { this.release(); }
  }
}

// --- Redaction ---------------------------------------------------------------
// Applied to anything logged or returned that could carry a credential or
// upstream detail (child stderr, error stacks, request paths).
export function redactText(value, maxLen = 500) {
  let s = String(value ?? '');
  s = s.replace(/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/g, ' ');
  s = s.replace(/\bBearer\s+\S+/gi, 'Bearer [redacted]');
  s = s.replace(/\b(authorization|api[_-]?key|access[_-]?token|refresh[_-]?token|password|passwd|secret|credential)\b\s*[:=]\s*\S+/gi, '$1=[redacted]');
  s = s.replace(/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?(?:-----END [A-Z ]*PRIVATE KEY-----|$)/g, '[redacted-private-key]');
  s = s.replace(/\b(?:sk|ghp|gho|github_pat|xox[baprs])[-_][A-Za-z0-9_-]{8,}\b/g, '[redacted]');
  s = s.replace(/\b[0-9a-f]{64}\b/gi, '[redacted-hash]');
  s = s.replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^/@\s]+@/gi, '$1[redacted]@');
  if (s.length > maxLen) s = s.slice(0, maxLen) + '…';
  return s;
}

// --- Private tmp dir ---------------------------------------------------------
// TMP_DIR must be a real directory (never a symlink — a planted symlink
// would redirect child-script scratch space) with mode 0700.
export function ensurePrivateTmpDir(dir) {
  let st = null;
  try { st = lstatSync(dir); } catch { /* create below */ }
  if (!st) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    st = lstatSync(dir);
  }
  if (st.isSymbolicLink()) throw new Error('TMP_DIR must not be a symlink');
  if (!st.isDirectory()) throw new Error('TMP_DIR must be a directory');
  try { chmodSync(dir, 0o700); } catch {
    throw new Error('TMP_DIR must be chmod-able to 0700 by the service user (check ownership/mount mode)');
  }
  const after = lstatSync(dir);
  if (after.isSymbolicLink() || (after.mode & 0o777) !== 0o700) {
    throw new Error('TMP_DIR must be a non-symlink directory with mode 0700');
  }
  return dir;
}

// --- Main-module detection ---------------------------------------------------
// import.meta.url vs process.argv[1] string comparison breaks when the
// server is invoked through a symlink, a relative path, or a path needing
// URL-encoding. Compare realpaths instead.
export function isMainModule(importMetaUrl, argv1) {
  if (!argv1) return false;
  try {
    return realpathSync(fileURLToPath(importMetaUrl)) === realpathSync(argv1);
  } catch { return false; }
}

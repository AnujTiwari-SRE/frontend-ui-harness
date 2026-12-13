#!/usr/bin/env node
// LocalCraft-style client for harness-api: embedded core + API enhancement.
//
// Shared contract (see API.md "Shared client contract"):
//   Env: HARNESS_API_URL (in Docker: http://harness-api:8791 via the shared
//        harness-net network; on a host: http://127.0.0.1:8791),
//        HARNESS_API_KEY (raw key, client-side only; server stores hashes).
//   Auth: exactly `Authorization: Bearer <key>` on every call except health.
//   Timeouts: blueprint/component/token/roll 5s, verify 60s.
//   Any error (unreachable, timeout, non-2xx, bad JSON) = embedded fallback.
//   Every API response carries kit_version + request_id; the caller records
//   manifest.api_used (true/false) + kit_version for the generated site.
//
// Usage:
//   HARNESS_API_URL=http://harness-api:8791 HARNESS_API_KEY=... \
//     node examples/client.mjs "tea stall" landing
// Zero dependencies; Node >= 18 (global fetch).

const API_URL = (process.env.HARNESS_API_URL ?? "http://127.0.0.1:8791").replace(/\/$/, "");
const API_KEY = process.env.HARNESS_API_KEY ?? "";

// Per-endpoint client timeouts (contract). Server deadlines are longer
// (verify 65s server-side) so the server never pre-empts the client.
export const TIMEOUTS_MS = {
  route: 5000, blueprint: 5000, components: 5000, tokens: 5000, roll: 5000,
  brand: 5000, verify: 60000,
};

async function apiCall(path, { method = "GET", body, timeoutMs }) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`harness-api responded ${res.status}`);
  const data = await res.json();
  if (!data || typeof data.kit_version !== "string" || typeof data.request_id !== "string") {
    throw new Error("harness-api response missing kit_version/request_id");
  }
  return data;
}

// Embedded stub: what LocalCraft ships in-process. Always available.
function embeddedRoute(businessType, screen) {
  return {
    active_blueprints: [{ id: "00", slug: "00-visual-craft-baseline" }],
    business_type: businessType,
    screen,
    routing_reason: "embedded fallback (00 baseline + generic)",
    api_used: false,
    kit_version: null,
    manifest: { api_used: false, kit_version: null },
  };
}

export async function routeBlueprint(businessType, screen) {
  try {
    const data = await apiCall("/v1/blueprints/route", {
      method: "POST",
      body: { business_type: businessType, screen },
      timeoutMs: TIMEOUTS_MS.route,
    });
    if (!Array.isArray(data.active_blueprints) || !data.active_blueprints.length) {
      throw new Error("harness-api response missing active_blueprints");
    }
    console.log(`[client] path=api blueprints=${data.active_blueprints.map((b) => b.id).join(",")} kit_version=${data.kit_version}`);
    return { ...data, api_used: true, manifest: { api_used: true, kit_version: data.kit_version, request_id: data.request_id } };
  } catch (err) {
    console.log(`[client] path=embedded fallback reason=${err.message}`);
    return embeddedRoute(businessType, screen);
  }
}

export async function verifyHtml(html, checks) {
  try {
    const data = await apiCall("/v1/verify", {
      method: "POST",
      body: { html, ...(checks ? { checks } : {}) },
      timeoutMs: TIMEOUTS_MS.verify,
    });
    return { ...data, api_used: true, manifest: { api_used: true, kit_version: data.kit_version, request_id: data.request_id } };
  } catch (err) {
    // Fallback: no verdict claimed. incomplete, never pass.
    console.log(`[client] verify path=embedded fallback reason=${err.message}`);
    return {
      verdict: "incomplete", score: null, subscores: {}, findings: [],
      incomplete: ["verify-api-unreachable"],
      api_used: false, kit_version: null,
      manifest: { api_used: false, kit_version: null },
    };
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const businessType = process.argv[2] ?? "tea stall";
  const screen = process.argv[3] ?? "landing";
  const result = await routeBlueprint(businessType, screen);
  console.log(JSON.stringify(result, null, 2));
}

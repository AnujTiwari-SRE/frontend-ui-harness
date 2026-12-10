---
name: ui-seo
description: Build-time SEO for harness projects — the head contract (title, description, canonical, OG, JSON-LD), one-h1 and landmark rules, robots.txt + sitemap.xml upkeep, and the pre-launch head checklist. Use when building or shipping any public page (landing, docs, catalogue, blog) or when a page must be discoverable. Post-launch audits of a live site are out of scope — see the hand-off at the end.
---

# UI SEO (build-time discovery contract)

SEO for a harness project is decided while the page is built, not after it ranks badly. This skill owns the **head contract** — the small set of tags and files every public page ships — and nothing else. Rankings, backlinks, keyword strategy and live-site audits belong to a dedicated SEO tool (hand-off below).

## The head contract (every public page, no exceptions)

| Element | Rule |
|---|---|
| `<title>` | 10–65 chars, pattern `Product — Outcome` on the home page; unique per route |
| Meta description | 50–170 chars, a real sentence about this page, never the site slogan reused everywhere |
| Canonical | Absolute `https://` URL of the production origin; one per page |
| Open Graph | `og:title`, `og:description`, `og:type`, `og:url` — mirroring the title/description unless a social-specific variant earns its place |
| JSON-LD | `@graph` with `WebSite` + `Organization` minimum (in the root head) |
| `<html lang>` | Always set |
| Headings | Exactly **one** visible `<h1>` per page; sections take `<h2>` |
| Landmarks | `<header>`, `<main>`, `<footer>` present on every page |

Enforcement: `lint-ui` `seo-*` rules gate static `index.html` (title/description lengths, OG presence, canonical, JSON-LD, robots/sitemap presence). `verify.mjs` `seo` gates check the **rendered** page (title, description length, canonical, OG, visible h1 count, `<main>` landmark) — framework metadata (Next `metadata`, TanStack `head`) is covered there, not by lint.

## JSON-LD by page type

- **Home / landing:** `WebSite` + `Organization` (root head) — add `SoftwareApplication` for a SaaS product page (Blueprint 03).
- **Catalogue / product detail:** `Product` with `offers` only when a real price exists (Blueprint 11).
- **Deep content pages:** `BreadcrumbList` matching the visible breadcrumb.
- **Docs / articles:** `Article` with the real publish date.
- **Never** `FAQPage` or `HowTo` schema — Google retired those rich results; emitting them is cargo-cult markup. Never invent ratings, reviews, prices or dates to fill a schema field — a missing field is honest, a fabricated one is a penalty risk.

## Discovery files (static root: `public/`, or the folder holding `index.html`)

- `robots.txt` — `User-agent: *` + `Allow: /` unless a route is genuinely private, and an absolute `Sitemap:` line.
- `sitemap.xml` — one `<url>` per **public** route, canonical origin only, `<lastmod>` updated when a page's content materially changes. Authenticated app routes stay out.
- `llms.txt` — the machine-readable index for AI agents; keep its route list in sync with the sitemap. It is not a ranking factor and is never a substitute for the two files above.

## The placeholder rule

Starters ship `https://your-domain.example/` as the canonical/OG/sitemap origin (v18 convention: `.example` is the RFC 2606 reserved TLD, so the placeholder can never resolve to a real site; lint `honesty-canonical` warns on it, and verify's quality gate hard-fails the old `example.com` placeholder) and a starter brand in the title. Those placeholders are scaffolding, not content. Before launch, replace **all** of: title, description, canonical, `og:url`, JSON-LD URLs, sitemap origins, and the `Sitemap:` line in robots.txt — with the production brand and origin. Shipping a placeholder is a defect; `ui-harness-init` carries this as an explicit launch-checklist step because no gate can know your real brand.

## Images and performance (the SEO you control in code)

- Every content image: real `alt` text (empty `alt=""` only for decoration), explicit width/height or aspect-ratio so it cannot shift layout (verify.mjs CLS gate backs this).
- The hero/LCP image is never lazy-loaded; below-the-fold images are. Fonts use the kit's preconnect + `display=swap` pattern already in the starters.
- Core Web Vitals are gated elsewhere (CLS in verify.mjs, budgets in the web-perf skill); this skill does not duplicate them.

## Hand-off: after launch

This skill ends at launch. For auditing the **live** site — technical SEO crawls, Search Console data, schema validation at scale, AI-search (GEO) visibility — install a dedicated audit skill alongside the harness, e.g. claude-seo (MIT, by AgriciDaniel):

```bash
npx skills add AgriciDaniel/claude-seo
```

It is deliberately **not** vendored into this kit: it is a fast-moving, Claude-Code-plugin-shaped audit tool with its own runtime, and users get the maintained version by installing it directly. Build with the harness, audit with claude-seo.

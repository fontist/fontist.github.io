# Fontist Website

[![build](https://github.com/fontist/fontist.github.io/actions/workflows/build.yml/badge.svg)](https://github.com/fontist/fontist.github.io/actions/workflows/build.yml)

This is the source for [fontist.org](https://www.fontist.org), built with [Vite](https://vitejs.dev/) + [vite-ssg](https://github.com/antfu-collective/vite-ssg) + Vue Router. It is the **root** of a family of sites that together cover the Fontist project — this repo hosts the landing page, blog, about pages, and the formulas/font/unicode browsers, while each tool's documentation lives in its own repository and is deployed to a subpath of `fontist.org`.

## Site architecture

`fontist.org` is a **multi-repo, multi-site** setup. This repo (`fontist/fontist.github.io`) is the GitHub Pages **org site** that owns the `fontist.org` custom domain and is served at the apex (`/`). Each documentation subsite lives in its **own repository**, deploys its **own** GitHub Pages, and is served at `fontist.org/<repo>/` via GitHub Pages' project-page-under-custom-domain routing.

```mermaid
flowchart TD
    subgraph repos["Repositories — each builds & deploys independently"]
        direction LR
        R0["<b>fontist/fontist.github.io</b><br/>(this repo)<br/>Vite + vite-ssg · build.yml"]
        R1["fontist/fontist<br/>(docs/)<br/>VitePress · docs.yml"]
        R2["fontist/fontisan<br/>(docs/)<br/>VitePress · docs.yml"]
        R3["fontist/formulas<br/>(docs/)<br/>VitePress + custom build · docs.yml"]
    end
    subgraph site["fontist.org (custom domain)"]
        direction LR
        U0["/<br/>landing · blog · about · formula & unicode browsers"]
        U1["/fontist/<br/>Fontist gem docs"]
        U2["/fontisan/<br/>Fontisan gem docs"]
        U3["/formulas/<br/>formula index (4,300+)"]
    end
    R0 -->|GitHub Pages| U0
    R1 -->|GitHub Pages| U1
    R2 -->|GitHub Pages| U2
    R3 -->|GitHub Pages| U3
    U0 -.->|nav links| U1
    U0 -.->|nav links| U2
    U0 -.->|nav links| U3
```

**How the routing works:** `fontist.github.io` owns the custom domain. Each subsite repo enables GitHub Pages with the same custom domain, so GitHub serves it at `fontist.org/<repo>/` — as long as this root repo does **not** publish content at those paths. Each subsite sets `base: "/<subsite>/"` in its VitePress config so generated asset/link paths include the subpath.

| Site | URL | Source repo | Default branch | Build entrypoint |
|---|---|---|---|---|
| Root (landing, blog, about, browsers) | `fontist.org/` | `fontist/fontist.github.io` *(this repo)* | `main` | `npm run build` |
| Fontist docs | `fontist.org/fontist/` | [`fontist/fontist`](https://github.com/fontist/fontist) (`docs/`) | `main` | `npm run build` *(in `docs/`)* |
| Fontisan docs | `fontist.org/fontisan/` | [`fontist/fontisan`](https://github.com/fontist/fontisan) (`docs/`) | `main` | `npm run build` *(in `docs/`)* |
| Formulas index | `fontist.org/formulas/` | [`fontist/formulas`](https://github.com/fontist/formulas) (`docs/`) | `v5` | `npm run build` *(in `docs/`, custom `build.js`)* |

> The Fontist GitHub Action ([`fontist/setup-fontist`](https://github.com/fontist/setup-fontist)) is a separate repo for CI/CD font installation and is not part of the docs site graph.

## Development

### This site (root)

```bash
npm install
npm run dev       # start the local dev server (prints the local URL)
npm run build     # fetch data → generate routes/sitemap → vite-ssg build → dist/
npm run preview   # preview the production build
```

The build step runs three things in order:
1. `scripts/fetch-data.sh` — pulls `formulas-data.json`, `fonts.json`, `font-metadata.json`, `coverage/`, and `fonts/*.woff2` from sibling repos / `fontist-archive`.
2. `scripts/gen-ssg-routes.mjs` — derives the `includedRoutes` list and `public/sitemap.xml` from the fetched JSON.
3. `vite-ssg build` — pre-renders every page listed in `includedRoutes` plus the static routes to `dist/`.

### Subsites

The subsites live in sibling repositories. Clone them alongside this repo:

```bash
git clone https://github.com/fontist/fontist.git  ../fontist
git clone https://github.com/fontist/fontisan.git ../fontisan
git clone https://github.com/fontist/formulas.git ../formulas
```

Then, from the subsite's `docs/` directory:

```bash
cd ../fontist/docs     # or ../fontisan/docs, ../formulas/docs
npm install
npm run dev            # local dev server
npm run build          # builds to docs/.vitepress/dist (+ post-build steps)
```

The `base` path defaults to the subsite's subpath (`/fontist/`, `/fontisan/`, `/formulas/`) via `process.env.BASE_PATH` in each subsite's `.vitepress/config.ts`, so a plain `npm run dev` works out of the box.

## Deployment

Every site deploys **automatically** when changes are pushed/merged to its default branch (`main`, or `v5` for formulas). There is nothing to deploy manually — open a PR in the relevant repo, merge it, and GitHub Pages handles the rest.

| Repo | Workflow | What it does |
|---|---|---|
| `fontist/fontist.github.io` | [`build.yml`](.github/workflows/build.yml) | fetch data → build → verify → upload artifact → deploy to Pages |
| `fontist/fontist` | `docs.yml` | same pattern (runs in `docs/`) |
| `fontist/fontisan` | `docs.yml` | same pattern (runs in `docs/`) |
| `fontist/formulas` | `docs.yml` | batched build (4,300+ pages) → combine → deploy |

Each site builds to static HTML and deploys via `actions/upload-pages-artifact` + `actions/deploy-pages`.

## Unicode data

The Unicode browser reads the generated dataset under `public/unicode/`
(`unicode-blocks.json`, `unicode-blocks/[block].json`, `indexes/`, and
`unicode-version.json`). The dataset currently targets **Unicode 18.0.0**
(released 2026-09-16; 353 blocks, 172,873 assigned records including the 65 Cc
control records in the UCD flat XML, 177 scripts).
It is generated from the upstream UCD XML at
`https://www.unicode.org/Public/18.0.0/ucdxml/ucd.all.flat.zip`:

```bash
npm run gen-unicode                                  # default version (18.0.0)
node scripts/gen-unicode-data.mjs --unicode-version=18.0.0   # explicit version
```

The generator caches the archive under `vendor/ucd/` (gitignored), writes the
per-block files and property indexes, and records the version and counts in
`public/unicode-version.json`. `scripts/__tests__/unicode-data.test.ts`
checks the manifest, block/script coverage, and the Unicode 18 additions
(including the Seal, Jurchen, Jurchen Radicals, Archaic Cuneiform Numerals,
Bengali Supplement, Musical Symbols Supplement, and Miscellaneous Symbols and
Arrows Extended blocks and the Jurc, Pcun, and Seal scripts).

## Adding blog posts

1. Add the post to the three mirrored sources (checked by `scripts/__tests__/blog-consistency.test.mjs`): `src/content/blog/<date>-<slug>.mdx` (rendered by Astro), `blog/<date>-<slug>.md` (NewsML feed source), and `public/content/blog/<date>-<slug>.md` (index source).
2. Frontmatter: `title`, `description`, `authors`, `date`, plus optional `updated` and `image`.

Blog posts get `BlogPosting` + `BreadcrumbList` JSON-LD structured data from the shared helper in `src/lib/structured-data.ts`, wired in `src/pages/blog/[slug].astro`. The source-level tests in `src/lib/__tests__/structured-data.test.ts` cover every post; `scripts/__tests__/blog-jsonld.test.mjs` validates the rendered HTML after a build.

## Conventions shared across all sites

For consistency, every site in the ecosystem follows these conventions. If you add a new site or change one, keep these aligned:

- **Per-page Open Graph / Twitter tags** — each site derives `og:title`, `og:description`, `og:url` from the page's data via `useHead()` in the page component, rather than using a single site-wide value.
- **Shared social card** — `og:image` points to `https://www.fontist.org/og-image.png` (PNG; SVG has poor support on Twitter/Facebook/LinkedIn).
- **`sitemap.xml` + `robots.txt`** — each site generates both. This site emits `public/sitemap.xml` at build time from `scripts/gen-ssg-routes.mjs`.
- **Directory-style URLs** — vite-ssg natively emits `foo/index.html` for the `foo` route, so both `/foo` and `/foo/` resolve on GitHub Pages.

## See also

- [fontist/fontist](https://github.com/fontist/fontist) — the Fontist gem and its documentation.
- [fontist/fontisan](https://github.com/fontist/fontisan) — the Fontisan gem and its documentation.
- [fontist/formulas](https://github.com/fontist/formulas) — the formula registry and searchable index.
- [fontist/setup-fontist](https://github.com/fontist/setup-fontist) — the official GitHub Action for installing Fontist in CI.

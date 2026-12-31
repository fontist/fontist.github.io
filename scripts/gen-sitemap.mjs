#!/usr/bin/env node
// gen-sitemap — walks dist/ after astro build to produce dist/sitemap.xml.
// MUST run AFTER astro build (the pages must exist in dist/).

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'

const root = process.cwd()
const dist = resolve(root, 'dist')

if (!existsSync(dist)) {
  console.warn('sitemap: dist/ does not exist; run astro build first')
  process.exit(0)
}

// Astro's static `redirects` emit a real dist/<route>/index.html containing a
// meta-refresh stub. That file exists, so a naive walk would list the URL in
// the sitemap — advertising a redirect as a page. Every canonical in the
// sitemap must be a final URL, so stubs are skipped. Detected by content rather
// than by re-reading astro.config.mjs, so a redirect added any other way is
// caught too.
const REDIRECT_MARKER = '<meta http-equiv="refresh"'
function isRedirectStub(abs) {
  try {
    return readFileSync(abs, 'utf8').includes(REDIRECT_MARKER)
  } catch {
    return false
  }
}

function* walkHtml(dir, base = '') {
  let entries = []
  try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
  for (const ent of entries) {
    if (ent.name.startsWith('.')) continue
    const abs = join(dir, ent.name)
    if (ent.isDirectory()) {
      yield* walkHtml(abs, base ? `${base}/${ent.name}` : ent.name)
    } else if (ent.name === 'index.html') {
      if (isRedirectStub(abs)) continue
      yield base ? `/${base}` : '/'
    }
  }
}

const today = new Date().toISOString().slice(0, 10)
function priorityFor(route) {
  if (route === '/') return '1.0'
  if (route === '/use-cases' || route.startsWith('/use-cases/')) return '0.9'
  if (route === '/capabilities' || route === '/trust') return '0.9'
  if (route.startsWith('/families/') && !route.endsWith('/unicode')) return '0.9'
  if (route.startsWith('/fonts/') && !route.endsWith('/unicode')) return '0.8'
  if (route.startsWith('/v1/formulas/')) return '0.7'
  if (route.startsWith('/unicode/')) return '0.6'
  return '0.5'
}

const routes = [...walkHtml(dist)].sort()
const urlset = routes
  .map((r) => {
    const loc = `https://www.fontist.org${r}`
    return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><priority>${priorityFor(r)}</priority></url>`
  })
  .join('\n')

writeFileSync(
  resolve(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlset}\n</urlset>\n`,
)
console.log(`sitemap: wrote ${routes.length} URLs to dist/sitemap.xml`)

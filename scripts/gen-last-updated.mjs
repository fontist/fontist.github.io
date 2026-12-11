#!/usr/bin/env node
// gen-last-updated — git-derived "last updated" metadata for Markdown docs.
//
// VitePress rendered a "Last updated" line on every content page (lastUpdated:
// true). Astro content collections carry no commit metadata, so this script
// asks git for the last commit date of each source file and writes a route →
// ISO-date map consumed at build time by src/lib/last-updated.ts.
//
// Run before `astro build`. If git is unavailable (e.g. a source tarball),
// a valid but empty map is written rather than failing the build.

import { execFileSync } from 'node:child_process'
import { readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = resolve(root, 'public/data')
const outFile = resolve(outDir, 'last-updated.json')

function gitLastUpdated(relPath) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', relPath], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : null
  } catch {
    return null
  }
}

function walk(dir, base = '', out = []) {
  let entries
  try {
    entries = readdirSync(resolve(dir, base), { withFileTypes: true })
  } catch {
    return out
  }
  for (const ent of entries) {
    const rel = base ? `${base}/${ent.name}` : ent.name
    if (ent.isDirectory()) walk(dir, rel, out)
    else if (/\.mdx?$/.test(ent.name)) out.push(rel)
  }
  return out
}

// Collection directories → route prefix. The route shape must match the page
// routes: blog/licenses use the bare id, guide keeps nested ids, pages map to
// the root path (about.mdx → /about).
function collect() {
  const routes = {}

  const add = (route, source) => {
    const date = gitLastUpdated(source)
    if (date) routes[route] = date
  }

  const guideDir = resolve(root, 'src/content/guide')
  for (const rel of walk(guideDir)) {
    const id = rel.replace(/\.mdx?$/, '')
    add(`/guide/${id}`, relative(root, resolve(guideDir, rel)))
  }

  const blogDir = resolve(root, 'src/content/blog')
  for (const rel of walk(blogDir)) {
    const id = rel.replace(/\.mdx?$/, '')
    add(`/blog/${id}`, relative(root, resolve(blogDir, rel)))
  }

  const licenseDir = resolve(root, 'src/content/licenses')
  for (const rel of walk(licenseDir)) {
    const id = rel.replace(/\.mdx?$/, '')
    add(`/licenses/${id}`, relative(root, resolve(licenseDir, rel)))
  }

  const pageDir = resolve(root, 'src/content/pages')
  for (const rel of walk(pageDir)) {
    const id = rel.replace(/\.mdx?$/, '')
    add(`/${id}`, relative(root, resolve(pageDir, rel)))
  }

  // Guide landing page renders public/content/guide/index.md.
  add('/guide', 'public/content/guide/index.md')

  // Orphaned-root integration pages (integrations/github-actions.md).
  const integrationDir = resolve(root, 'integrations')
  for (const rel of walk(integrationDir)) {
    const id = rel.replace(/\.mdx?$/, '')
    add(`/integrations/${id}`, relative(root, resolve(integrationDir, rel)))
  }

  return Object.fromEntries(Object.entries(routes).sort(([a], [b]) => a.localeCompare(b)))
}

let routes = {}
try {
  routes = collect()
} catch (err) {
  console.warn(`last-updated: ${err.message} — writing empty map`)
}

mkdirSync(outDir, { recursive: true })
writeFileSync(outFile, JSON.stringify(routes, null, 2) + '\n')
console.log(`last-updated: wrote ${Object.keys(routes).length} routes to public/data/last-updated.json`)

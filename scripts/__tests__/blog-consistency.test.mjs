// Blog consistency, editorial floor, and delist-redirect invariants.
//
// (1) The journal is deliberately stored three times: blog/*.md is the NewsML
//     spoke source (spoke.yaml `contentDir`), public/content/blog/*.md is what
//     scripts/gen-blog-index.mjs reads into index.json (and what src/ssg-routes
//     .ts scans), and src/content/blog/*.mdx is the Astro collection the site
//     renders. Nothing derives one from another, so they drift silently. The
//     2026-07-05 UFO post shipped in two of the three and was therefore missing
//     from the homepage "recent" list — the exact failure this catches.
//
// (2) The editorial floor from riboseinc/site-guidelines 09-news-editorial
//     .md: a launch post needs 2,000 words of prose, every other post 800.
//     "Prose" means text, not code, so fences and inline code are stripped —
//     the same rule the network news-quality gate applies. This counts the
//     markdown source, which runs ~50 words BELOW the built-page count (that
//     one also sees the page chrome), so a pass here is a pass there.
//
// (3) A published URL is forever. Anything moved under archive/ must be gone
//     from every live source and must have a redirect in astro.config.mjs.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '../..')
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8')
const readOpt = (rel) => (existsSync(resolve(ROOT, rel)) ? read(rel) : null)

const dated = (dir, ext) =>
  readdirSync(resolve(ROOT, dir))
    .filter((f) => /^\d{4}-\d{2}-\d{2}-/.test(f) && f.endsWith(ext))
    .map((f) => f.slice(0, -ext.length))
    .sort()

const blogSources = () => dated('blog', '.md')
const staticSources = () => dated('public/content/blog', '.md')
const siteSources = () => dated('src/content/blog', '.mdx')

// Post slugs held to the launch floor rather than the general one. A launch
// post is one announcing the project itself; keep this list to those.
const LAUNCH_FLOOR = new Set(['2022-02-11-introducing-fontist'])
const LAUNCH_WORDS = 2000
const POST_WORDS = 800

// Prose words in a markdown/MDX source: frontmatter, code fences, inline code
// and HTML tags removed. Headings count — they are prose — matching the
// network gate, which counts the built page's main region minus pre/code.
function proseWords(text) {
  return text
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter((w) => /[\p{L}\p{N}]/u.test(w)).length
}

const titleOf = (text) => {
  const m = text.match(/^title:\s*(.+)$/m)
  if (!m) return ''
  return m[1].trim().replace(/^["']|["']$/g, '')
}

const walk = (dir, out = []) => {
  const abs = resolve(ROOT, dir)
  if (!existsSync(abs)) return out
  for (const ent of readdirSync(abs, { withFileTypes: true })) {
    const rel = dir ? `${dir}/${ent.name}` : ent.name
    if (ent.isDirectory()) walk(rel, out)
    else out.push(rel)
  }
  return out
}

describe('blog — the three post sources agree', () => {
  it('blog/*.md, public/content/blog/*.md and src/content/blog/*.mdx list the same posts', () => {
    const newsml = blogSources()
    const statics = staticSources()
    const site = siteSources()
    assert.ok(site.length > 0, 'the site collection must contain posts')
    assert.deepEqual([...newsml].sort(), [...site].sort(), 'blog/*.md (feed source) is out of sync with src/content/blog/*.mdx')
    assert.deepEqual([...statics].sort(), [...site].sort(), 'public/content/blog/*.md (index source) is out of sync with src/content/blog/*.mdx')
  })

  it('content/blog/index.json lists exactly the posts in public/content/blog', () => {
    const idx = readOpt('public/content/blog/index.json')
    if (idx === null) return // generated at build; gen-blog-index owns it
    const indexed = JSON.parse(idx).map((p) => p.slug).sort()
    assert.deepEqual(indexed, staticSources(), 'index.json is stale — run: node scripts/gen-blog-index.mjs')
  })

  it('every post meets its prose floor', () => {
    for (const slug of siteSources()) {
      const words = proseWords(read(`src/content/blog/${slug}.mdx`))
      const floor = LAUNCH_FLOOR.has(slug) ? LAUNCH_WORDS : POST_WORDS
      assert.ok(
        words >= floor,
        `${slug}: ${words} prose words, floor is ${floor}`,
      )
    }
  })

  it('no two posts share a title', () => {
    const titles = siteSources().map((s) => titleOf(read(`src/content/blog/${s}.mdx`)))
    const dupes = titles.filter((t, i) => titles.indexOf(t) !== i)
    assert.deepEqual(dupes, [], 'duplicate post titles')
  })
})

describe('blog — a delisted post keeps its URL', () => {
  const archived = walk('archive').filter((f) => /\.(md|mdx)$/.test(f))
  const redirects = (() => {
    const src = read('astro.config.mjs')
    const block = src.match(/redirects:\s*\{([\s\S]*?)\n\s*\},/)
    if (!block) return {}
    return Object.fromEntries(
      [...block[1].matchAll(/'([^']+)':\s*'([^']+)'/g)].map((m) => [m[1], m[2]]),
    )
  })()

  it('archive/ exists and holds the delisted sources', () => {
    assert.ok(archived.length > 0, 'expected archived post sources under archive/')
  })

  it('every archived post is gone from all three live sources', () => {
    const live = new Set([...blogSources(), ...staticSources(), ...siteSources()])
    for (const rel of archived) {
      const slug = rel.split('/').pop().replace(/\.mdx?$/, '')
      assert.ok(!live.has(slug), `${slug} is archived but still live: ${rel}`)
    }
  })

  it('every archived post URL redirects, and nothing redirects to a missing page', () => {
    const targets = new Set([
      '/about', '/blog', '/',
      ...siteSources().map((s) => `/blog/${s}`),
    ])
    for (const rel of archived) {
      const slug = rel.split('/').pop().replace(/\.mdx?$/, '')
      const target = redirects[`/blog/${slug}`]
      assert.ok(target, `/blog/${slug} is archived with no redirect — a published URL must never 404`)
      assert.ok(targets.has(target), `/blog/${slug} redirects to ${target}, which is not a known page`)
    }
  })
})

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import {
  AUDIENCES,
  GUIDE_USE_CASES,
  NAV_MENUS,
  NAV_LINKS,
  FOOTER_COLUMNS,
} from '../site-ia.ts'

const ROOT = process.cwd()

const STATIC_ROUTES = new Set([
  '/',
  '/about',
  '/blog',
  '/compare',
  '/families',
  '/guide',
  '/licenses',
  '/unicode',
  '/privacy',
  '/terms',
  '/v1/formulas',
  '/integrations/github-actions',
  '/capabilities',
  '/trust',
  '/use-cases',
  '/reports',
  '/faq',
  '/publishers',
])

const audienceSlugs = new Set(AUDIENCES.map((a) => a.slug))

function fileForRoute(path: string): string | null {
  const clean = path.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  if (clean.startsWith('/use-cases/')) {
    const slug = clean.slice('/use-cases/'.length)
    return audienceSlugs.has(slug) ? 'audience' : null
  }
  if (clean.startsWith('/guide/use-cases/')) {
    const slug = clean.slice('/guide/use-cases/'.length)
    const file = resolve(ROOT, 'src/content/guide/use-cases', `${slug}.mdx`)
    return existsSync(file) ? file : null
  }
  if (clean.startsWith('/guide/')) {
    const slug = clean.slice('/guide/'.length)
    const file = resolve(ROOT, 'src/content/guide', `${slug}.mdx`)
    return existsSync(file) ? file : null
  }
  if (STATIC_ROUTES.has(clean)) return 'static'
  return null
}

function assertLink(label: string, href: string) {
  if (/^https?:\/\//.test(href)) {
    assert.match(href, /^https:\/\/[^\s]+$/, `${label}: external link must be https: ${href}`)
    return
  }
  assert.ok(href.startsWith('/'), `${label}: internal link must start with /: ${href}`)
  assert.ok(fileForRoute(href), `${label}: no route or content file for ${href}`)
}

describe('site IA — audiences', () => {
  it('defines the five audience segments', () => {
    assert.deepEqual(
      AUDIENCES.map((a) => a.slug),
      ['developers', 'publishing', 'ci', 'licensing', 'ai-pipelines'],
    )
  })

  it('keeps every slug unique and every field populated', () => {
    const seen = new Set<string>()
    for (const a of AUDIENCES) {
      assert.ok(!seen.has(a.slug), `duplicate slug ${a.slug}`)
      seen.add(a.slug)
      assert.ok(a.navLabel.trim(), `${a.slug}: navLabel`)
      assert.ok(a.eyebrow.trim(), `${a.slug}: eyebrow`)
      assert.ok(a.title.trim(), `${a.slug}: title`)
      assert.ok(a.deck.trim(), `${a.slug}: deck`)
      assert.ok(a.metaTitle.trim(), `${a.slug}: metaTitle`)
      assert.ok(a.metaDescription.trim(), `${a.slug}: metaDescription`)
      assert.ok(a.problems.length >= 3, `${a.slug}: problems`)
      assert.ok(a.outcomes.length >= 3, `${a.slug}: outcomes`)
      assert.ok(a.quickstarts.length >= 2, `${a.slug}: quickstarts`)
      assert.ok(a.proof.length >= 3, `${a.slug}: proof`)
      assert.ok(a.related.length >= 3, `${a.slug}: related`)
      for (const p of a.problems) assert.ok(p.title && p.body, `${a.slug}: problem fields`)
      for (const o of a.outcomes) {
        assert.ok(o.title && o.body, `${a.slug}: outcome fields`)
        if (o.href) assertLink(`${a.slug} outcome`, o.href)
      }
      for (const q of a.quickstarts) assert.ok(q.title && q.code.trim(), `${a.slug}: quickstart fields`)
      for (const p of a.proof) assert.ok(p.value && p.label, `${a.slug}: proof fields`)
      for (const r of a.related) assertLink(`${a.slug} related`, r.href)
    }
  })

  it('points guideSlugs at real use-case articles', () => {
    for (const a of AUDIENCES) {
      for (const slug of a.guideSlugs) {
        const file = resolve(ROOT, 'src/content/guide/use-cases', `${slug}.mdx`)
        assert.ok(existsSync(file), `${a.slug}: missing ${file}`)
      }
    }
  })
})

describe('site IA — guide use cases', () => {
  it('lists all seven use-case articles', () => {
    assert.equal(GUIDE_USE_CASES.length, 7)
    for (const g of GUIDE_USE_CASES) {
      const file = resolve(ROOT, 'src/content/guide/use-cases', `${g.slug}.mdx`)
      assert.ok(existsSync(file), `missing guide use case ${g.slug}`)
      assert.ok(g.title && g.blurb, `guide use case ${g.slug} copy`)
    }
  })
})

describe('site IA — navigation', () => {
  it('resolves every menu link', () => {
    for (const menu of NAV_MENUS) {
      assert.ok(menu.id && menu.label, `menu ${menu.id}`)
      assert.ok(menu.groups.length >= 1, `menu ${menu.id} groups`)
      for (const group of menu.groups) {
        assert.ok(group.heading, `menu ${menu.id} heading`)
        for (const link of group.links) assertLink(`nav ${menu.id}`, link.href)
      }
    }
  })

  it('resolves every primary link', () => {
    for (const link of NAV_LINKS) assertLink('nav link', link.href)
  })

  it('does not repeat an href across the primary navigation', () => {
    const hrefs = [
      ...NAV_MENUS.flatMap((m) => m.groups.flatMap((g) => g.links.map((l) => l.href))),
      ...NAV_LINKS.map((l) => l.href),
    ]
    const dupes = hrefs.filter((h, i) => hrefs.indexOf(h) !== i)
    assert.deepEqual(dupes, [], `duplicate nav hrefs: ${dupes.join(', ')}`)
  })

  it('links every audience from the Solutions menu', () => {
    const solutions = NAV_MENUS.find((m) => m.id === 'solutions')
    assert.ok(solutions, 'solutions menu')
    const hrefs = new Set(solutions.groups.flatMap((g) => g.links.map((l) => l.href)))
    assert.ok(hrefs.has('/use-cases'))
    for (const a of AUDIENCES) assert.ok(hrefs.has(`/use-cases/${a.slug}`), `missing ${a.slug}`)
  })
})

describe('site IA — footer', () => {
  it('resolves every internal footer link and marks external ones', () => {
    for (const column of FOOTER_COLUMNS) {
      assert.ok(column.title, 'footer column title')
      for (const link of column.links) {
        assert.ok(link.label, `footer link label for ${link.href}`)
        if (link.external) {
          assert.match(link.href, /^https:\/\//, `external footer link ${link.href}`)
        } else {
          assertLink('footer', link.href)
        }
      }
    }
  })
})

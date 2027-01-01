// Rendered-page JSON-LD check for Fontist Journal articles.
//
// The source-level helper tests live in src/lib/__tests__/structured-data.test.ts.
// This file validates what actually ships: every dist/blog/<slug>/index.html
// must carry parseable BlogPosting + BreadcrumbList JSON-LD with a
// timezone-qualified datePublished, author URLs, publisher, image and
// mainEntityOfPage — the same contract the 2027-01-01 news audit checks.
//
// Skips when dist/ has not been built (fresh clone or `npm test` before
// `npm run build`), like scripts/__tests__/ssg-smoke.test.mjs.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { load as yamlLoad } from 'js-yaml'

const ROOT = resolve(import.meta.dirname, '../..')
const DIST = resolve(ROOT, 'dist')
const BLOG_SRC = resolve(ROOT, 'src/content/blog')
const HAS_DIST = existsSync(DIST) && statSync(DIST).isDirectory()
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/
const ARTICLE_TYPES = ['NewsArticle', 'Article', 'BlogPosting', 'Report', 'TechArticle']
const REDIRECT_MARKER = '<meta http-equiv="refresh"'

function frontmatterOf(name) {
  const source = readFileSync(resolve(BLOG_SRC, name), 'utf8')
  const match = /^---\n([\s\S]*?)\n---/.exec(source)
  assert.ok(match, `${name} has frontmatter`)
  return yamlLoad(match[1])
}

const posts = readdirSync(BLOG_SRC)
  .filter((name) => name.endsWith('.mdx'))
  .sort()
  .map((name) => {
    const slug = name.replace(/\.mdx$/, '')
    const data = frontmatterOf(name)
    return { slug, title: data.title, date: slug.slice(0, 10), updated: data.updated }
  })

function jsonLdBlocks(html) {
  return [
    ...html.matchAll(
      /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((m) => m[1].trim())
}

function checkRenderedPost(slug, title, date, updated, html) {
  const canonical = `https://www.fontist.org/blog/${slug}`
  assert.ok(
    html.includes(`<link rel="canonical" href="${canonical}">`),
    `${slug}: canonical link should be ${canonical}`,
  )

  const blocks = jsonLdBlocks(html)
  assert.ok(
    blocks.length >= 2,
    `${slug}: expected BlogPosting + BreadcrumbList JSON-LD blocks, found ${blocks.length}`,
  )
  const nodes = blocks.map((raw, i) => {
    assert.ok(!raw.includes('</script'), `${slug}: block ${i} closes the script element early`)
    // Valid JSON, and escaped `<` survives the parser as the same character.
    return JSON.parse(raw)
  })

  for (const node of nodes) {
    assert.equal(node['@context'], 'https://schema.org', `${slug}: @context`)
  }

  const blogNodes = nodes.filter((node) => node['@type'] === 'BlogPosting')
  assert.equal(blogNodes.length, 1, `${slug}: exactly one BlogPosting node`)
  const post = blogNodes[0]
  assert.ok(ARTICLE_TYPES.includes(post['@type']), `${slug}: article @type`)
  assert.equal(post.headline, title, `${slug}: headline`)
  assert.equal(post.url, canonical, `${slug}: url`)
  assert.deepEqual(
    post.mainEntityOfPage,
    { '@type': 'WebPage', '@id': canonical },
    `${slug}: mainEntityOfPage`,
  )
  assert.match(String(post.datePublished), ISO_WITH_ZONE, `${slug}: datePublished`)
  assert.match(String(post.dateModified), ISO_WITH_ZONE, `${slug}: dateModified`)
  assert.equal(
    String(post.datePublished).slice(0, 10),
    date,
    `${slug}: structured date must agree with the dated slug`,
  )
  if (!updated) {
    assert.equal(post.dateModified, post.datePublished, `${slug}: dateModified default`)
  }
  assert.ok(
    html.includes(`<time datetime="${date}"`),
    `${slug}: visible date must agree with datePublished`,
  )
  assert.equal(post.inLanguage, 'en', `${slug}: inLanguage`)

  assert.ok(Array.isArray(post.author), `${slug}: author must be an array`)
  assert.ok(post.author.length > 0, `${slug}: author`)
  for (const author of post.author) {
    assert.ok(author.name, `${slug}: author name`)
    assert.match(String(author.url), /^https:\/\/www\.fontist\.org\//, `${slug}: author url`)
    assert.ok(
      author['@type'] === 'Person' || author['@type'] === 'Organization',
      `${slug}: author @type`,
    )
  }

  const publisher = post.publisher
  assert.equal(publisher['@type'], 'Organization', `${slug}: publisher @type`)
  assert.equal(publisher.name, 'Fontist', `${slug}: publisher name`)
  assert.equal(publisher.url, 'https://www.fontist.org', `${slug}: publisher url`)
  assert.match(
    String(publisher.logo.url),
    /^https:\/\/www\.fontist\.org\//,
    `${slug}: publisher logo url`,
  )

  const imageUrl = typeof post.image === 'string' ? post.image : post.image && post.image.url
  assert.match(String(imageUrl), /^https:\/\/www\.fontist\.org\//, `${slug}: image url`)
  if (post.image && typeof post.image === 'object') {
    assert.equal(post.image['@type'], 'ImageObject', `${slug}: image @type`)
    assert.equal(post.image.width, 1200, `${slug}: image width`)
    assert.equal(post.image.height, 630, `${slug}: image height`)
  }

  const crumbs = nodes.filter((node) => node['@type'] === 'BreadcrumbList')
  assert.equal(crumbs.length, 1, `${slug}: exactly one BreadcrumbList node`)
  const items = crumbs[0].itemListElement
  assert.ok(Array.isArray(items) && items.length === 3, `${slug}: three breadcrumb items`)
  assert.deepEqual(
    items.map((item) => item.position),
    [1, 2, 3],
    `${slug}: breadcrumb positions`,
  )
  for (const item of items) {
    assert.equal(item['@type'], 'ListItem', `${slug}: breadcrumb item @type`)
    assert.match(String(item.item), /^https:\/\/www\.fontist\.org\//, `${slug}: breadcrumb url`)
  }
  assert.equal(items[2].name, title, `${slug}: breadcrumb last name`)
  assert.equal(items[2].item, canonical, `${slug}: breadcrumb last url`)
}

describe('blog JSON-LD — rendered pages', () => {
  it('emits complete BlogPosting and BreadcrumbList JSON-LD for every post', { skip: !HAS_DIST }, () => {
    assert.ok(posts.length > 0, 'expected blog posts in src/content/blog')
    for (const { slug, title, date, updated } of posts) {
      const file = resolve(DIST, 'blog', slug, 'index.html')
      assert.ok(existsSync(file), `${slug}: expected built page ${file}`)
      checkRenderedPost(slug, title, date, updated, readFileSync(file, 'utf8'))
    }
  })

  it('covers every article page built under dist/blog', { skip: !HAS_DIST }, () => {
    const blogDist = resolve(DIST, 'blog')
    const pages = readdirSync(blogDist, { withFileTypes: true })
      .filter((ent) => ent.isDirectory())
      .map((ent) => resolve(blogDist, ent.name, 'index.html'))
      .filter((file) => existsSync(file))
      .map((file) => ({ file, html: readFileSync(file, 'utf8') }))
      // Astro's static redirects emit meta-refresh stubs for delisted posts;
      // those are not article pages.
      .filter(({ html }) => !html.includes(REDIRECT_MARKER))

    assert.ok(pages.length >= posts.length, 'expected rendered article pages')
    for (const { file, html } of pages) {
      const blocks = jsonLdBlocks(html)
      const types = blocks.flatMap((raw) => {
        const node = JSON.parse(raw)
        return node['@type']
      })
      assert.ok(types.includes('BlogPosting'), `${file}: missing BlogPosting JSON-LD`)
      assert.ok(types.includes('BreadcrumbList'), `${file}: missing BreadcrumbList JSON-LD`)
    }
  })
})

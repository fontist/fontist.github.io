// Structured data for Fontist Journal posts: BlogPosting + BreadcrumbList.
//
// The helper is pure, so these tests cover it directly and also run it over
// every real post in src/content/blog to catch a post that would ship without
// complete JSON-LD. The dist-level check lives in
// scripts/__tests__/blog-jsonld.test.mjs.

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { load as yamlLoad } from 'js-yaml'

import {
  SITE_ORIGIN,
  JOURNAL_NAME,
  isoDateTime,
  authorEntries,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  serializeJsonLd,
} from '../structured-data.ts'

const ROOT = process.cwd()
const BLOG_DIR = resolve(ROOT, 'src/content/blog')
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/

function frontmatterOf(file: string): Record<string, any> {
  const source = readFileSync(file, 'utf8')
  const match = /^---\n([\s\S]*?)\n---/.exec(source)
  assert.ok(match, `${file} has frontmatter`)
  return yamlLoad(match[1]) as Record<string, any>
}

const posts = readdirSync(BLOG_DIR)
  .filter((name) => name.endsWith('.mdx'))
  .sort()
  .map((name) => {
    const slug = name.replace(/\.mdx$/, '')
    return {
      slug,
      file: resolve(BLOG_DIR, name),
      frontmatter: frontmatterOf(resolve(BLOG_DIR, name)),
      url: `${SITE_ORIGIN}/blog/${slug}`,
    }
  })

describe('isoDateTime', () => {
  it('gives a bare date UTC midnight with an explicit offset', () => {
    assert.equal(isoDateTime('2027-01-01'), '2027-01-01T00:00:00+00:00')
  })

  it('adds seconds and a UTC offset to a zone-less timestamp', () => {
    assert.equal(isoDateTime('2027-01-01T09:30'), '2027-01-01T09:30:00+00:00')
  })

  it('keeps a non-UTC offset and normalises Z to +00:00', () => {
    assert.equal(isoDateTime('2027-01-01T09:30:00+08:00'), '2027-01-01T09:30:00+08:00')
    assert.equal(isoDateTime('2027-01-01T09:30:00Z'), '2027-01-01T09:30:00+00:00')
  })

  it('renders Date objects in UTC with an offset', () => {
    assert.equal(isoDateTime(new Date('2027-01-01T09:30:00Z')), '2027-01-01T09:30:00+00:00')
  })

  it('returns undefined for missing or invalid values', () => {
    assert.equal(isoDateTime(undefined), undefined)
    assert.equal(isoDateTime(null), undefined)
    assert.equal(isoDateTime('not-a-date'), undefined)
  })
})

describe('authorEntries', () => {
  it('models the shared team byline as an Organisation', () => {
    const entries = authorEntries(['The Fontist team'])
    assert.equal(entries.length, 1)
    assert.equal(entries[0]['@type'], 'Organization')
    assert.equal(entries[0].name, 'The Fontist team')
    assert.equal(entries[0].url, `${SITE_ORIGIN}/about`)
    assert.deepEqual(entries[0].sameAs, ['https://github.com/fontist'])
  })

  it('models named contributors as Persons with a URL', () => {
    const entries = authorEntries(['Ronald Tse', 'Hassan Akbar'])
    assert.equal(entries.length, 2)
    for (const entry of entries) {
      assert.equal(entry['@type'], 'Person')
      assert.equal(entry.url, `${SITE_ORIGIN}/about`)
    }
    assert.deepEqual(entries.map((e) => e.name), ['Ronald Tse', 'Hassan Akbar'])
  })

  it('accepts a single author string and drops blanks', () => {
    assert.deepEqual(authorEntries('Ronald Tse').map((e) => e.name), ['Ronald Tse'])
    assert.deepEqual(authorEntries(['', '  ']), [])
  })
})

describe('blogPostingJsonLd — every published post', () => {
  it('emits complete, timezone-qualified BlogPosting data for every post', () => {
    assert.ok(posts.length > 0, 'the blog collection must contain posts')
    for (const { slug, frontmatter, url } of posts) {
      const node = blogPostingJsonLd({
        title: frontmatter.title,
        description: frontmatter.description,
        date: frontmatter.date,
        updated: frontmatter.updated,
        authors: frontmatter.authors,
        url,
        image: frontmatter.image,
      })

      assert.ok(node, slug)
      assert.equal(node['@context'], 'https://schema.org', slug)
      assert.equal(node['@type'], 'BlogPosting', slug)
      assert.equal(node.headline, frontmatter.title, slug)
      assert.equal(node.description, frontmatter.description, slug)
      assert.equal(node.url, url, slug)
      assert.deepEqual(node.mainEntityOfPage, { '@type': 'WebPage', '@id': url }, slug)
      assert.match(String(node.datePublished), ISO_WITH_ZONE, slug)
      assert.match(String(node.dateModified), ISO_WITH_ZONE, slug)
      assert.equal(
        String(node.datePublished).slice(0, 10),
        slug.slice(0, 10),
        `${slug}: structured date must agree with the dated slug`,
      )
      assert.equal(node.inLanguage, 'en', slug)

      assert.ok(Array.isArray(node.author), slug)
      const authors = node.author as Array<Record<string, unknown>>
      assert.ok(authors.length > 0, `${slug}: must credit at least one author`)
      for (const author of authors) {
        assert.ok(author.name, `${slug}: author name`)
        assert.equal(author.url, `${SITE_ORIGIN}/about`, `${slug}: author url`)
        assert.ok(
          author['@type'] === 'Person' || author['@type'] === 'Organization',
          `${slug}: author type`,
        )
      }

      const publisher = node.publisher as Record<string, any>
      assert.equal(publisher['@type'], 'Organization', slug)
      assert.equal(publisher.name, 'Fontist', slug)
      assert.equal(publisher.url, SITE_ORIGIN, slug)
      assert.equal(publisher.logo.url, `${SITE_ORIGIN}/web-app-manifest-512x512.png`, slug)
      assert.equal(publisher.logo.width, 512, slug)
      assert.equal(publisher.logo.height, 512, slug)

      const image = node.image as Record<string, any>
      assert.equal(image['@type'], 'ImageObject', slug)
      assert.equal(image.url, `${SITE_ORIGIN}/og-image.png`, slug)
      assert.equal(image.width, 1200, slug)
      assert.equal(image.height, 630, slug)

      const isPartOf = node.isPartOf as Record<string, any>
      assert.equal(isPartOf['@type'], 'Blog', slug)
      assert.equal(isPartOf.name, JOURNAL_NAME, slug)
      assert.equal(isPartOf.url, `${SITE_ORIGIN}/blog`, slug)
    }
  })

  it('falls back to datePublished for dateModified when no update exists', () => {
    const node = blogPostingJsonLd({
      title: 'Post',
      date: '2027-01-01',
      authors: ['The Fontist team'],
      url: `${SITE_ORIGIN}/blog/post`,
    })
    assert.ok(node)
    assert.equal(node.datePublished, '2027-01-01T00:00:00+00:00')
    assert.equal(node.dateModified, node.datePublished)
  })

  it('uses an explicit update date and a custom image path when given', () => {
    const node = blogPostingJsonLd({
      title: 'Post',
      date: '2026-04-14',
      updated: '2027-01-02T08:00:00+08:00',
      authors: ['The Fontist team'],
      url: `${SITE_ORIGIN}/blog/post`,
      image: '/og/custom.png',
    })
    assert.ok(node)
    assert.equal(node.dateModified, '2027-01-02T08:00:00+08:00')
    assert.equal((node.image as Record<string, unknown>).url, `${SITE_ORIGIN}/og/custom.png`)
  })

  it('returns undefined without a title or a parseable date', () => {
    assert.equal(
      blogPostingJsonLd({ title: '', date: '2027-01-01', url: `${SITE_ORIGIN}/blog/x` }),
      undefined,
    )
    assert.equal(
      blogPostingJsonLd({ title: 'Post', date: '', url: `${SITE_ORIGIN}/blog/x` }),
      undefined,
    )
  })
})

describe('breadcrumbJsonLd', () => {
  it('links Home, Journal and the article in order', () => {
    const url = `${SITE_ORIGIN}/blog/2027-01-01-fontist-2027-year-in-review`
    const node = breadcrumbJsonLd('Fontist in 2027', url)
    assert.equal(node['@context'], 'https://schema.org')
    assert.equal(node['@type'], 'BreadcrumbList')
    const items = node.itemListElement as Array<Record<string, unknown>>
    assert.deepEqual(
      items.map((item) => [item.position, item.name, item.item]),
      [
        [1, 'Home', `${SITE_ORIGIN}/`],
        [2, 'Journal', `${SITE_ORIGIN}/blog`],
        [3, 'Fontist in 2027', url],
      ],
    )
    for (const item of items) {
      assert.equal(item['@type'], 'ListItem')
      assert.match(String(item.item), /^https:\/\/www\.fontist\.org\//)
    }
  })
})

describe('serializeJsonLd', () => {
  it('escapes markup-significant brackets so values cannot close the script', () => {
    const node = blogPostingJsonLd({
      title: 'A </script><script> title',
      date: '2027-01-01',
      authors: ['The Fontist team'],
      url: `${SITE_ORIGIN}/blog/x`,
    })
    assert.ok(node)
    const serialized = serializeJsonLd(node)
    assert.ok(!serialized.includes('<'), 'serialized JSON-LD must not contain <')
    const parsed = JSON.parse(serialized)
    assert.equal(parsed.headline, node.headline)
    assert.equal(parsed['@type'], 'BlogPosting')
  })

  it('round-trips ordinary nodes unchanged', () => {
    const node = breadcrumbJsonLd('Post', `${SITE_ORIGIN}/blog/post`)
    assert.deepEqual(JSON.parse(serializeJsonLd(node)), node)
  })
})

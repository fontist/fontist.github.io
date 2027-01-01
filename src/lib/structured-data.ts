// Structured data (schema.org JSON-LD) for Fontist Journal articles.
//
// Every post emits a BlogPosting node plus a BreadcrumbList. The helper is
// pure and shared so src/pages/blog/[slug].astro (and any future article
// route) builds the same graph from the post's frontmatter and canonical URL.
// Dates are normalised to ISO 8601 with an explicit time and world clock
// offset: frontmatter carries date-only values, while Google News expects a
// date and time and Google Search recommends a timezone.

export const SITE_ORIGIN = 'https://www.fontist.org'
export const SITE_NAME = 'Fontist'
export const JOURNAL_NAME = 'Fontist Journal'
export const JOURNAL_PATH = '/blog'
const ABOUT_PATH = '/about'
const GITHUB_ORG_URL = 'https://github.com/fontist'
// Shared 1200×630 social card (public/og-image.png) and the 512px app icon
// used as the publisher logo (public/web-app-manifest-512x512.png).
const DEFAULT_IMAGE_PATH = '/og-image.png'
const PUBLISHER_LOGO_PATH = '/web-app-manifest-512x512.png'

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const ISO_DATETIME =
  /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/

export type DateInput = string | Date | undefined | null

function normaliseOffset(zone: string | undefined): string {
  if (!zone || zone === 'Z' || zone === 'z') return '+00:00'
  const match = /^([+-])(\d{2}):?(\d{2})$/.exec(zone)
  if (!match) return '+00:00'
  return `${match[1]}${match[2]}:${match[3]}`
}

/**
 * Normalise a frontmatter date, git commit date or Date into an ISO 8601
 * timestamp carrying a time and a timezone offset.
 *
 * - `2026-04-14` -> `2026-04-14T00:00:00+00:00` (UTC midnight).
 * - `2026-04-14T09:30` (no zone) -> `2026-04-14T09:30:00+00:00`.
 * - `2026-04-14T09:30:00Z` -> `2026-04-14T09:30:00+00:00`.
 * - `2026-04-14T09:30:00+08:00` is preserved, seconds added if missing.
 * - a `Date` is rendered in UTC.
 */
export function isoDateTime(value: DateInput): string | undefined {
  if (value == null) return undefined

  const raw = value instanceof Date ? '' : String(value).trim()
  if (raw) {
    const dateOnly = ISO_DATE.exec(raw)
    if (dateOnly) return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}T00:00:00+00:00`

    const stamp = ISO_DATETIME.exec(raw)
    if (stamp) {
      const [, date, hour, minute, second = '00', zone] = stamp
      return `${date}T${hour}:${minute}:${second}${normaliseOffset(zone)}`
    }
  }

  const parsed = value instanceof Date ? value : new Date(raw)
  if (Number.isNaN(parsed.getTime())) return undefined
  return `${parsed.toISOString().slice(0, 19)}+00:00`
}

export interface AuthorEntry {
  '@type': 'Person' | 'Organization'
  name: string
  url: string
  sameAs?: string[]
}

// The shared team byline is an Organization; named contributors are Persons.
// Both link to the site's About page (the closest owned identity page until
// per-author pages exist); the team also points at the GitHub organisation.
export function authorEntries(authors: string[] | string | undefined): AuthorEntry[] {
  const list = Array.isArray(authors) ? authors : authors ? [authors] : []
  return list
    .map((name) => (typeof name === 'string' ? name.trim() : ''))
    .filter(Boolean)
    .map((name) =>
      /^the fontist team$/i.test(name)
        ? {
            '@type': 'Organization' as const,
            name,
            url: `${SITE_ORIGIN}${ABOUT_PATH}`,
            sameAs: [GITHUB_ORG_URL],
          }
        : {
            '@type': 'Person' as const,
            name,
            url: `${SITE_ORIGIN}${ABOUT_PATH}`,
          },
    )
}

export interface BlogPostingInput {
  title: string
  description?: string
  date: DateInput
  updated?: DateInput
  authors?: string[] | string
  url: string
  image?: string
}

function absoluteUrl(value: string): string {
  return new URL(value, SITE_ORIGIN).href
}

export function blogPostingJsonLd(
  input: BlogPostingInput,
): Record<string, unknown> | undefined {
  const datePublished = isoDateTime(input.date)
  if (!input.title || !datePublished) return undefined
  const dateModified = isoDateTime(input.updated) ?? datePublished
  const authors = authorEntries(input.authors)
  const imageUrl = absoluteUrl(input.image ?? DEFAULT_IMAGE_PATH)

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.title,
    ...(input.description ? { description: input.description } : {}),
    url: input.url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': input.url,
    },
    datePublished,
    dateModified,
    ...(authors.length ? { author: authors } : {}),
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_ORIGIN,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl(PUBLISHER_LOGO_PATH),
        width: 512,
        height: 512,
      },
    },
    image: {
      '@type': 'ImageObject',
      url: imageUrl,
      width: 1200,
      height: 630,
    },
    isPartOf: {
      '@type': 'Blog',
      name: JOURNAL_NAME,
      url: `${SITE_ORIGIN}${JOURNAL_PATH}`,
    },
    inLanguage: 'en',
  }
}

export function breadcrumbJsonLd(title: string, url: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_ORIGIN}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Journal',
        item: `${SITE_ORIGIN}${JOURNAL_PATH}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: url,
      },
    ],
  }
}

/**
 * Serialise a JSON-LD node safely for inline `<script>` content. Escaping `<`
 * stops any string value from closing the script element; the result is still
 * valid JSON and parses back to the same object.
 */
export function serializeJsonLd(node: Record<string, unknown>): string {
  return JSON.stringify(node).replace(/</g, '\\u003c')
}

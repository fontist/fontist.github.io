// Privacy-respecting funnel helpers shared by the Astro pages that render
// audience/use-case CTAs, the client tracker in src/scripts/funnel.ts, and
// the offline report in scripts/funnel-report.mjs.
//
// Nothing here reads cookies, localStorage, or fingerprintable signals. The
// only event fields are the event name, a sanitised page path, the CTA
// placement, a query-free destination, and allowlisted utm_* campaign
// parameters. See reports/FUNNEL-ANALYTICS.md for the measurement policy.

export type FunnelTarget = 'docs' | 'install'
export type FunnelEventName = 'landing_view' | 'docs_click' | 'install_click'

export const LANDING_EVENT: FunnelEventName = 'landing_view'

export const FUNNEL_EVENTS: Record<FunnelTarget, FunnelEventName> = {
  docs: 'docs_click',
  install: 'install_click',
}

export const UTM_SOURCE = 'fontist.org'

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const
export type UtmKey = (typeof UTM_KEYS)[number]

const SITE_ORIGIN = 'https://www.fontist.org'

// Docs subsites are separate repositories deployed under their own paths on
// www.fontist.org. Links that leave this site for one of them are the
// cross-property hops where UTMs belong.
const DOCS_SUBSITE_RE = /^\/(fontist|fontisan|formulas)(\/|$)/

export interface UtmParams {
  medium: string
  campaign: string
  content?: string
  term?: string
  source?: string
}

export interface FunnelLinkOptions extends UtmParams {
  step?: FunnelTarget
}

export interface FunnelLinkAttrs {
  href: string
  'data-funnel-step'?: FunnelTarget
  'data-funnel-placement'?: string
}

export interface FunnelEventInput {
  event: FunnelEventName
  page: string
  target?: FunnelTarget | null
  placement?: string
  search?: string
  href?: string
}

export interface FunnelEvent {
  event: FunnelEventName
  page: string
  target?: FunnelTarget
  placement?: string
  destination?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
}

function parseUrl(href: string): URL | null {
  try {
    return new URL(href, SITE_ORIGIN)
  } catch {
    return null
  }
}

export function isFunnelLandingPath(pathname: string): boolean {
  const clean = pathname.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  if (clean === '/') return true
  if (clean === '/use-cases' || clean.startsWith('/use-cases/')) return true
  if (clean === '/capabilities' || clean.startsWith('/capabilities/')) return true
  if (clean === '/trust' || clean.startsWith('/trust/')) return true
  return false
}

// A link is a docs/install conversion when it leads to the documentation
// subsites, to the guide/reference pages, or to the installation entry points.
export function classifyFunnelTarget(href: string): FunnelTarget | null {
  const url = parseUrl(href)
  if (!url) return null
  const path = url.pathname

  if (url.hostname === 'www.fontist.org') {
    if (DOCS_SUBSITE_RE.test(path)) return 'docs'
    if (path === '/guide' || path.startsWith('/guide/')) return 'docs'
    if (path === '/integrations/github-actions') return 'install'
    if (path === '/licenses' || path === '/capabilities' || path === '/trust') return 'docs'
  }

  if (url.hostname === 'github.com' && /^\/fontist\/(setup-fontist|fontist)(\/|$)/.test(path)) {
    return 'install'
  }
  return null
}

// True when the link leaves this site for another fontist.org property
// (docs subsite) or an external destination. Internal links stay clean — no
// UTMs on the same-site URL — so canonical URLs and caching are not disturbed.
export function isCrossPropertyLink(href: string): boolean {
  const url = parseUrl(href)
  if (!url) return false
  if (url.hostname !== 'www.fontist.org') return true
  return DOCS_SUBSITE_RE.test(url.pathname)
}

export function addUtmParams(href: string, params: UtmParams): string {
  const url = parseUrl(href)
  if (!url || !/^https?:$/.test(url.protocol)) return href
  url.searchParams.set('utm_source', params.source || UTM_SOURCE)
  url.searchParams.set('utm_medium', params.medium)
  url.searchParams.set('utm_campaign', params.campaign)
  if (params.content) url.searchParams.set('utm_content', params.content)
  if (params.term) url.searchParams.set('utm_term', params.term)
  if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return url.toString()
  return `${url.pathname}${url.search}${url.hash}`
}

export function funnelLink(href: string, opts: FunnelLinkOptions): FunnelLinkAttrs {
  const step = opts.step ?? classifyFunnelTarget(href)
  if (!step) return { href }

  const tagged = isCrossPropertyLink(href)
    ? addUtmParams(href, {
        source: opts.source,
        medium: opts.medium,
        campaign: opts.campaign,
        content: opts.content,
        term: opts.term,
      })
    : href

  return {
    href: tagged,
    'data-funnel-step': step,
    ...(opts.content ? { 'data-funnel-placement': opts.content } : {}),
  }
}

export function sanitizePath(value: unknown): string {
  if (typeof value !== 'string') return '/'
  const clean = value.replace(/[?#].*$/, '')
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`
  return withSlash.slice(0, 200) || '/'
}

function pickUtm(search: string | undefined): Pick<FunnelEvent, UtmKey> {
  const out: Partial<Record<UtmKey, string>> = {}
  if (!search) return out as Pick<FunnelEvent, UtmKey>
  let params: URLSearchParams
  try {
    params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  } catch {
    return out as Pick<FunnelEvent, UtmKey>
  }
  for (const key of UTM_KEYS) {
    const value = params.get(key)
    if (value) out[key] = value.replace(/\s+/g, ' ').trim().slice(0, 100)
  }
  return out as Pick<FunnelEvent, UtmKey>
}

// Query-free destination: scheme + host + path only. User-supplied query
// strings (emails, tokens, search terms) never leave the page.
export function sanitizeDestination(href: string | undefined): string | undefined {
  if (!href) return undefined
  const url = parseUrl(href)
  if (!url) return undefined
  return `${url.origin}${url.pathname}`
}

export function buildFunnelEvent(input: FunnelEventInput): FunnelEvent {
  const event: FunnelEvent = {
    event: input.event,
    page: sanitizePath(input.page),
  }
  if (input.target) event.target = input.target
  if (input.placement) event.placement = input.placement.replace(/\s+/g, ' ').trim().slice(0, 80)
  const destination = sanitizeDestination(input.href)
  if (input.href && destination) event.destination = destination
  Object.assign(event, pickUtm(input.search))
  return event
}

export interface PrivacySignals {
  globalPrivacyControl?: boolean
  doNotTrack?: string | null
  webdriver?: boolean
}

// Respect Global Privacy Control and DoNotTrack, and stay silent under
// automated browsers (webdriver) so tests and crawlers do not inflate events.
export function trackingAllowed(signals: PrivacySignals): boolean {
  if (signals.globalPrivacyControl === true) return false
  const dnt = (signals.doNotTrack ?? '').toLowerCase()
  if (dnt === '1' || dnt === 'yes') return false
  if (signals.webdriver === true) return false
  return true
}

export interface FunnelCounts {
  landingViews: number
  docsClicks: number
  installClicks: number
}

export function countEvents(events: Array<{ event: string }>): FunnelCounts {
  const counts: FunnelCounts = { landingViews: 0, docsClicks: 0, installClicks: 0 }
  for (const e of events) {
    if (e.event === 'landing_view') counts.landingViews++
    else if (e.event === 'docs_click') counts.docsClicks++
    else if (e.event === 'install_click') counts.installClicks++
  }
  return counts
}

export function conversionRates(counts: FunnelCounts): {
  docsPerLanding: number | null
  installPerLanding: number | null
  installPerDocs: number | null
} {
  const rate = (num: number, den: number) => (den > 0 ? num / den : null)
  return {
    docsPerLanding: rate(counts.docsClicks, counts.landingViews),
    installPerLanding: rate(counts.installClicks, counts.landingViews),
    installPerDocs: rate(counts.installClicks, counts.docsClicks),
  }
}

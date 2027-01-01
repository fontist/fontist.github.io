import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  addUtmParams,
  buildFunnelEvent,
  classifyFunnelTarget,
  conversionRates,
  countEvents,
  funnelLink,
  isCrossPropertyLink,
  isFunnelLandingPath,
  sanitizeDestination,
  sanitizePath,
  trackingAllowed,
} from '../funnel.ts'

describe('funnel — landing paths', () => {
  it('recognises the audience and platform landing pages', () => {
    assert.equal(isFunnelLandingPath('/'), true)
    assert.equal(isFunnelLandingPath('/use-cases'), true)
    assert.equal(isFunnelLandingPath('/use-cases/developers/'), true)
    assert.equal(isFunnelLandingPath('/capabilities'), true)
    assert.equal(isFunnelLandingPath('/trust'), true)
  })
  it('ignores content pages and docs subsites', () => {
    assert.equal(isFunnelLandingPath('/blog/2027-01-01-state-of-the-font-supply-chain'), false)
    assert.equal(isFunnelLandingPath('/fontist/'), false)
    assert.equal(isFunnelLandingPath('/guide/use-cases/pdf-generation'), false)
  })
})

describe('funnel — CTA classification', () => {
  it('classifies docs subsite and reference links as docs', () => {
    assert.equal(classifyFunnelTarget('https://www.fontist.org/fontist/'), 'docs')
    assert.equal(classifyFunnelTarget('https://www.fontist.org/fontist/guide/manifests'), 'docs')
    assert.equal(classifyFunnelTarget('https://www.fontist.org/fontisan/cli/'), 'docs')
    assert.equal(classifyFunnelTarget('/guide/use-cases/pdf-generation'), 'docs')
    assert.equal(classifyFunnelTarget('/licenses'), 'docs')
  })
  it('classifies install entry points as install', () => {
    assert.equal(classifyFunnelTarget('/integrations/github-actions'), 'install')
    assert.equal(classifyFunnelTarget('https://github.com/fontist/setup-fontist'), 'install')
    assert.equal(classifyFunnelTarget('https://github.com/fontist/fontist/releases'), 'install')
  })
  it('returns null for unrelated links', () => {
    assert.equal(classifyFunnelTarget('/blog'), null)
    assert.equal(classifyFunnelTarget('https://www.unicode.org/versions/Unicode18.0.0/'), null)
  })
})

describe('funnel — UTM tagging', () => {
  it('adds campaign parameters to cross-property docs links', () => {
    const out = addUtmParams('https://www.fontist.org/fontist/', {
      medium: 'use-case',
      campaign: 'use-case-developers',
      content: 'hero-primary',
    })
    const url = new URL(out)
    assert.equal(url.searchParams.get('utm_source'), 'fontist.org')
    assert.equal(url.searchParams.get('utm_medium'), 'use-case')
    assert.equal(url.searchParams.get('utm_campaign'), 'use-case-developers')
    assert.equal(url.searchParams.get('utm_content'), 'hero-primary')
  })
  it('preserves existing query parameters and hashes', () => {
    const out = addUtmParams('https://github.com/fontist/fontist/releases?foo=1#assets', {
      medium: 'use-case',
      campaign: 'use-case-ci',
      content: 'outcome-4',
    })
    const url = new URL(out)
    assert.equal(url.searchParams.get('foo'), '1')
    assert.equal(url.hash, '#assets')
    assert.equal(url.searchParams.get('utm_campaign'), 'use-case-ci')
  })
  it('leaves internal site links clean but stamps the funnel attributes', () => {
    assert.equal(isCrossPropertyLink('/integrations/github-actions'), false)
    assert.equal(isCrossPropertyLink('https://www.fontist.org/fontist/'), true)
    const attrs = funnelLink('/integrations/github-actions', {
      medium: 'use-case',
      campaign: 'use-case-publishing',
      content: 'hero-primary',
    })
    assert.equal(attrs.href, '/integrations/github-actions')
    assert.equal(attrs['data-funnel-step'], 'install')
    assert.equal(attrs['data-funnel-placement'], 'hero-primary')
  })
  it('tags cross-property docs links with UTM and funnel attributes', () => {
    const attrs = funnelLink('https://www.fontist.org/fontist/', {
      medium: 'use-case',
      campaign: 'use-case-developers',
      content: 'hero-primary',
    })
    assert.equal(attrs['data-funnel-step'], 'docs')
    assert.match(attrs.href, /[?&]utm_campaign=use-case-developers/)
  })
  it('leaves untracked links untouched', () => {
    const attrs = funnelLink('https://www.unicode.org/versions/Unicode18.0.0/', {
      medium: 'report',
      campaign: 'state-of-font-supply-chain-2027',
      content: 'citation',
    })
    assert.deepEqual(attrs, { href: 'https://www.unicode.org/versions/Unicode18.0.0/' })
  })
})

describe('funnel — event payload', () => {
  it('keeps only allowlisted fields and strips query strings from destinations', () => {
    const event = buildFunnelEvent({
      event: 'docs_click',
      page: '/use-cases/developers?email=someone@example.com#top',
      target: 'docs',
      placement: 'hero-primary',
      search: '?utm_source=newsletter&utm_campaign=launch&email=someone@example.com',
      href: 'https://www.fontist.org/fontist/?utm_content=hero&session=abc#install',
    })
    assert.deepEqual(event, {
      event: 'docs_click',
      page: '/use-cases/developers',
      target: 'docs',
      placement: 'hero-primary',
      destination: 'https://www.fontist.org/fontist/',
      utm_source: 'newsletter',
      utm_campaign: 'launch',
    })
  })
  it('sanitises paths and destinations', () => {
    assert.equal(sanitizePath('use-cases/ci?x=1'), '/use-cases/ci')
    assert.equal(sanitizeDestination('https://example.com/a/b?token=secret#frag'), 'https://example.com/a/b')
    assert.equal(sanitizeDestination('not a url with spaces'), 'https://www.fontist.org/not%20a%20url%20with%20spaces')
  })
})

describe('funnel — privacy guard', () => {
  it('honours Global Privacy Control and DoNotTrack', () => {
    assert.equal(trackingAllowed({ globalPrivacyControl: true }), false)
    assert.equal(trackingAllowed({ doNotTrack: '1' }), false)
    assert.equal(trackingAllowed({ doNotTrack: 'yes' }), false)
    assert.equal(trackingAllowed({ webdriver: true }), false)
    assert.equal(trackingAllowed({ globalPrivacyControl: false, doNotTrack: null }), true)
    assert.equal(trackingAllowed({ doNotTrack: '0' }), true)
  })
})

describe('funnel — conversion maths', () => {
  it('counts events and computes landing-to-docs/install rates', () => {
    const counts = countEvents([
      { event: 'landing_view' },
      { event: 'landing_view' },
      { event: 'landing_view' },
      { event: 'landing_view' },
      { event: 'docs_click' },
      { event: 'docs_click' },
      { event: 'install_click' },
      { event: 'other_ignored' },
    ])
    assert.deepEqual(counts, { landingViews: 4, docsClicks: 2, installClicks: 1 })
    const rates = conversionRates(counts)
    assert.equal(rates.docsPerLanding, 0.5)
    assert.equal(rates.installPerLanding, 0.25)
    assert.equal(rates.installPerDocs, 0.5)
  })
  it('returns null rates when the denominator is zero', () => {
    const rates = conversionRates({ landingViews: 0, docsClicks: 2, installClicks: 1 })
    assert.equal(rates.docsPerLanding, null)
    assert.equal(rates.installPerLanding, null)
    assert.equal(rates.installPerDocs, 0.5)
  })
})

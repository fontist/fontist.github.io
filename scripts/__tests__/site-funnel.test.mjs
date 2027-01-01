// Funnel instrumentation + report publication checks.
//
// Source checks always run. Rendered checks require dist/ (skip before a
// build, like scripts/__tests__/ssg-smoke.test.mjs).
//
// They enforce the privacy-respecting analytics contract in
// reports/FUNNEL-ANALYTICS.md: audience pages carry data-funnel CTA markers,
// cross-property docs/install links carry the UTM taxonomy, and external
// citation links never carry UTM parameters.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

const ROOT = resolve(import.meta.dirname, '../..')
const DIST = resolve(ROOT, 'dist')
const HAS_DIST = existsSync(DIST) && statSync(DIST).isDirectory()
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8')

describe('reports — publication sources and citations', () => {
  it('ships the annual report in all three blog sources', () => {
    for (const rel of [
      'src/content/blog/2027-01-01-state-of-the-font-supply-chain.mdx',
      'public/content/blog/2027-01-01-state-of-the-font-supply-chain.md',
      'blog/2027-01-01-state-of-the-font-supply-chain.md',
    ]) {
      assert.ok(existsSync(resolve(ROOT, rel)), `${rel} exists`)
      const text = read(rel)
      assert.match(text, /State of the font supply chain 2027/)
      for (const domain of [
        'unicode.org',
        'iso.org',
        'cisa.gov',
        'cyclonedx.org',
        'spdx.dev',
        'openfontlicense.org',
        'almanac.httparchive.org',
      ]) {
        assert.ok(text.includes(domain), `${rel} cites ${domain}`)
      }
    }
  })

  it('ships the reusable quarterly template and funnel guidance', () => {
    const template = read('reports/QUARTERLY-REPORT-TEMPLATE.md')
    assert.match(template, /Fontist quarterly supply-chain report/)
    assert.match(template, /FUNNEL-ANALYTICS\.md/)
    assert.match(template, /report-snapshot\.mjs/)
    assert.match(template, /funnel-report\.mjs/)

    const guidance = read('reports/FUNNEL-ANALYTICS.md')
    assert.match(guidance, /privacy/i)
    assert.match(guidance, /utm_source/)
    assert.match(guidance, /Global\s+Privacy\s+Control/)
    assert.match(guidance, /landing_view/)
    assert.match(guidance, /docs_click/)
    assert.match(guidance, /install_click/)
  })

  it('publishes a /reports hub linked from the footer', () => {
    assert.ok(existsSync(resolve(ROOT, 'src/pages/reports/index.astro')))
    const origin = read('src/lib/site-ia.ts')
    assert.match(origin, /href: '\/reports'/)
  })
})

function* walkHtml(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walkHtml(path)
    else if (entry.name.endsWith('.html')) yield path
  }
}

function hrefs(html) {
  return [...html.matchAll(/\bhref="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))
}

const SKIP_DIST = HAS_DIST ? false : 'dist/ not built — run npm run build first'

describe('funnel — built page instrumentation', { skip: SKIP_DIST }, () => {
  it('every audience page renders docs/install CTAs with funnel attributes', () => {
    const useCasesDir = resolve(DIST, 'use-cases')
    assert.ok(existsSync(useCasesDir), 'dist/use-cases exists')
    const pages = readdirSync(useCasesDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(resolve(useCasesDir, d.name, 'index.html')))
      .map((d) => d.name)
    assert.ok(pages.length >= 5, `expected at least 5 audience pages, found ${pages.length}`)
    for (const slug of pages) {
      const html = readFileSync(resolve(useCasesDir, slug, 'index.html'), 'utf8')
      assert.match(html, /data-funnel-step="(docs|install)"/, `${slug}: has a funnel CTA`)
      assert.match(html, /data-funnel-placement="hero-primary"/, `${slug}: primary CTA is instrumented`)
      assert.match(html, /utm_campaign=use-case-/, `${slug}: cross-property CTA carries the use-case campaign UTM`)
    }
  })

  it('cross-property docs/install links carry the UTM taxonomy; citations stay clean', () => {
    const citationHosts = [
      'unicode.org',
      'iso.org',
      'cisa.gov',
      'cyclonedx.org',
      'spdx.dev',
      'openfontlicense.org',
      'almanac.httparchive.org',
    ]
    let checkedDocs = 0
    for (const path of walkHtml(DIST)) {
      const html = readFileSync(path, 'utf8')
      for (const href of hrefs(html)) {
        let url
        try {
          url = new URL(href, 'https://www.fontist.org')
        } catch {
          continue
        }
        if (citationHosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))) {
          assert.equal(url.searchParams.has('utm_source'), false, `${path}: citation ${href} must not carry UTM`)
        }
        if (url.hostname === 'www.fontist.org' && /^\/(fontist|fontisan)\//.test(url.pathname) && url.searchParams.has('utm_source')) {
          assert.equal(url.searchParams.get('utm_source'), 'fontist.org', `${path}: ${href}`)
          assert.ok(url.searchParams.get('utm_medium'), `${path}: ${href} has utm_medium`)
          assert.ok(url.searchParams.get('utm_campaign'), `${path}: ${href} has utm_campaign`)
          assert.ok(url.searchParams.get('utm_content'), `${path}: ${href} has utm_content`)
          checkedDocs++
        }
      }
    }
    assert.ok(checkedDocs > 0, 'expected at least one UTM-tagged docs link in the built site')
  })

  it('publishes the annual report and reports hub', () => {
    const report = resolve(DIST, 'blog', '2027-01-01-state-of-the-font-supply-chain', 'index.html')
    assert.ok(existsSync(report), 'report page built')
    const html = readFileSync(report, 'utf8')
    for (const domain of ['unicode.org', 'iso.org', 'cisa.gov', 'cyclonedx.org', 'spdx.dev', 'openfontlicense.org', 'almanac.httparchive.org']) {
      assert.ok(html.includes(domain), `report page links ${domain}`)
    }
    assert.ok(html.includes('/reports'), 'report links the reports page')
    assert.ok(existsSync(resolve(DIST, 'reports', 'index.html')), '/reports hub built')
    assert.ok(html.includes('data-funnel-step') || readFileSync(resolve(DIST, 'use-cases', 'developers', 'index.html'), 'utf8').includes('data-funnel-step'))
  })
})

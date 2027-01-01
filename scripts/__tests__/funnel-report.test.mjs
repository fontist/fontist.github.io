import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { summarizeEvents, renderMarkdown } from '../funnel-report.mjs'

const EVENTS = [
  { event: 'landing_view', page: '/use-cases/developers' },
  { event: 'landing_view', page: '/use-cases/developers' },
  { event: 'landing_view', page: '/use-cases/developers' },
  { event: 'landing_view', page: '/use-cases/developers' },
  { event: 'docs_click', page: '/use-cases/developers', target: 'docs', placement: 'hero-primary', utm_campaign: 'use-case-developers' },
  { event: 'docs_click', page: '/use-cases/developers', target: 'docs', placement: 'outcome-1', utm_campaign: 'use-case-developers' },
  { event: 'install_click', page: '/use-cases/developers', target: 'install', placement: 'hero-primary', utm_campaign: 'use-case-developers' },
  { event: 'landing_view', page: '/use-cases/ci' },
  { event: 'landing_view', page: '/use-cases/ci' },
  { event: 'install_click', page: '/use-cases/ci', target: 'install', placement: 'hero-primary', utm_campaign: 'use-case-ci' },
  { event: 'unrelated_event', page: '/use-cases/ci' },
]

describe('funnel-report — summarize by page', () => {
  const summary = summarizeEvents(EVENTS, 'page')

  it('counts landing views, docs clicks, and install clicks per page', () => {
    const dev = summary.rows.find((r) => r.group === '/use-cases/developers')
    assert.ok(dev)
    assert.equal(dev.landingViews, 4)
    assert.equal(dev.docsClicks, 2)
    assert.equal(dev.installClicks, 1)
    assert.equal(dev.docsPerLandingPct, 50)
    assert.equal(dev.installPerLandingPct, 25)
    assert.equal(dev.installPerDocsPct, 50)

    const ci = summary.rows.find((r) => r.group === '/use-cases/ci')
    assert.ok(ci)
    assert.equal(ci.landingViews, 2)
    assert.equal(ci.docsClicks, 0)
    assert.equal(ci.installClicks, 1)
    assert.equal(ci.docsPerLandingPct, 0)
    assert.equal(ci.installPerLandingPct, 50)
    assert.equal(ci.installPerDocsPct, null)
  })

  it('ignores unknown event names', () => {
    const total = summary.rows.reduce((sum, r) => sum + r.landingViews + r.docsClicks + r.installClicks, 0)
    assert.equal(total, 10)
  })

  it('supports grouping by campaign, placement, and all', () => {
    const byCampaign = summarizeEvents(EVENTS, 'campaign')
    assert.deepEqual(
      byCampaign.rows.map((r) => [r.group, r.landingViews, r.docsClicks, r.installClicks]),
      [
        ['(none)', 6, 0, 0],
        ['use-case-ci', 0, 0, 1],
        ['use-case-developers', 0, 2, 1],
      ],
    )
    const byPlacement = summarizeEvents(EVENTS, 'placement')
    assert.ok(byPlacement.rows.some((r) => r.group === 'hero-primary' && r.docsClicks === 1 && r.installClicks === 2))
    const all = summarizeEvents(EVENTS, 'all')
    assert.deepEqual(all.rows, [
      {
        group: '(all)',
        landingViews: 6,
        docsClicks: 2,
        installClicks: 2,
        docsPerLandingPct: 33.3,
        installPerLandingPct: 33.3,
        installPerDocsPct: 100,
      },
    ])
  })

  it('renders a markdown table with n/a for undefined rates', () => {
    const md = renderMarkdown(summary)
    assert.match(md, /\| \/use-cases\/developers \| 4 \| 2 \| 1 \| 50\.0% \| 25\.0% \| 50\.0% \|/)
    assert.match(md, /\| \/use-cases\/ci \| 2 \| 0 \| 1 \| 0\.0% \| 50\.0% \| n\/a \|/)
  })
})

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

describe('funnel-report — CLI', () => {
  it('accepts an events file with --group campaign --json and --out', () => {
    const dir = mkdtempSync(join(tmpdir(), 'funnel-report-'))
    const input = join(dir, 'events.json')
    const out = join(dir, 'summary.json')
    writeFileSync(input, JSON.stringify({ events: EVENTS }))
    const script = resolve(import.meta.dirname, '..', 'funnel-report.mjs')
    execFileSync(process.execPath, [script, input, '--group', 'campaign', '--json', '--out', out], {
      stdio: 'pipe',
    })
    const parsed = JSON.parse(readFileSync(out, 'utf8'))
    assert.equal(parsed.group, 'campaign')
    assert.ok(Array.isArray(parsed.rows))
    assert.ok(parsed.rows.some((r) => r.group === 'use-case-developers' && r.docsClicks === 2))
  })

  it('rejects unknown group values', () => {
    const dir = mkdtempSync(join(tmpdir(), 'funnel-report-'))
    const input = join(dir, 'events.json')
    writeFileSync(input, '[]')
    const script = resolve(import.meta.dirname, '..', 'funnel-report.mjs')
    assert.throws(() => execFileSync(process.execPath, [script, input, '--group', 'bogus'], { stdio: 'pipe' }))
  })
})

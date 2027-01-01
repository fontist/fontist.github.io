#!/usr/bin/env node
// funnel-report — turn an aggregate, privacy-respecting funnel event export
// into landing-page -> docs/install conversion rates.
//
// Usage:
//   node scripts/funnel-report.mjs events.json
//   node scripts/funnel-report.mjs events.json --group campaign --json
//   node scripts/funnel-report.mjs events.json --out reports/2027-Q1.md
//
// Input is a JSON array of events, or an object with an `events` array:
//   [{ "event": "landing_view", "page": "/use-cases/developers" },
//    { "event": "docs_click", "page": "/use-cases/developers",
//      "target": "docs", "placement": "hero-primary" },
//    { "event": "install_click", "page": "/use-cases/ci" }]
//
// The export must contain aggregate events only — no cookies, user ids, IP
// addresses, or raw query strings. The event schema is produced by
// src/scripts/funnel.ts and documented in reports/FUNNEL-ANALYTICS.md.
//
// See reports/QUARTERLY-REPORT-TEMPLATE.md for where the numbers go.

import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KNOWN_EVENTS = new Set(['landing_view', 'docs_click', 'install_click'])
const GROUPS = new Set(['page', 'campaign', 'placement', 'all'])

function parseArgs(argv) {
  const opts = { input: null, group: 'page', json: false, out: null, help: false }
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') opts.json = true
    else if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--group') {
      const value = argv[++i]
      if (!value || value.startsWith('-')) throw new Error('--group requires a value')
      opts.group = value
    } else if (arg.startsWith('--group=')) opts.group = arg.slice('--group='.length)
    else if (arg === '--out') {
      const value = argv[++i]
      if (!value || value.startsWith('-')) throw new Error('--out requires a path')
      opts.out = value
    } else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length)
    else if (arg.startsWith('-')) throw new Error(`unknown option: ${arg}`)
    else if (!opts.input) opts.input = arg
    else throw new Error(`unexpected argument: ${arg}`)
  }
  if (!GROUPS.has(opts.group)) {
    throw new Error(`--group must be one of: ${[...GROUPS].join(', ')}`)
  }
  return opts
}

function loadEvents(input) {
  const raw = JSON.parse(readFileSync(resolve(input), 'utf8'))
  const list = Array.isArray(raw) ? raw : raw?.events
  if (!Array.isArray(list)) {
    throw new Error('input must be a JSON array of events or an object with an "events" array')
  }
  return list.filter((e) => e && typeof e === 'object' && KNOWN_EVENTS.has(e.event))
}

function groupKey(event, group) {
  if (group === 'all') return '(all)'
  if (group === 'campaign') return event.utm_campaign || '(none)'
  if (group === 'placement') return event.placement || '(none)'
  return event.page || '/'
}

function pct(num, den) {
  if (!den) return null
  return Math.round((num / den) * 1000) / 10
}

export function summarizeEvents(events, group = 'page') {
  const groups = new Map()
  for (const event of events) {
    const key = groupKey(event, group)
    let row = groups.get(key)
    if (!row) {
      row = { group: key, landingViews: 0, docsClicks: 0, installClicks: 0 }
      groups.set(key, row)
    }
    if (event.event === 'landing_view') row.landingViews++
    else if (event.event === 'docs_click') row.docsClicks++
    else if (event.event === 'install_click') row.installClicks++
  }
  const rows = [...groups.values()]
    .sort((a, b) => b.landingViews - a.landingViews || a.group.localeCompare(b.group))
    .map((row) => ({
      ...row,
      docsPerLandingPct: pct(row.docsClicks, row.landingViews),
      installPerLandingPct: pct(row.installClicks, row.landingViews),
      installPerDocsPct: pct(row.installClicks, row.docsClicks),
    }))
  return { group, rows }
}

function fmt(value) {
  return value === null ? 'n/a' : `${value.toFixed(1)}%`
}

export function renderMarkdown(summary) {
  const label = { page: 'Page', campaign: 'Campaign', placement: 'Placement', all: 'All' }[summary.group] ?? 'Group'
  const lines = [
    `| ${label} | Landing views | Docs clicks | Install clicks | Landing → docs | Landing → install | Docs → install |`,
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
  ]
  for (const row of summary.rows) {
    lines.push(
      `| ${row.group.replace(/\|/g, '\\|')} | ${row.landingViews} | ${row.docsClicks} | ${row.installClicks} | ${fmt(row.docsPerLandingPct)} | ${fmt(row.installPerLandingPct)} | ${fmt(row.installPerDocsPct)} |`,
    )
  }
  return lines.join('\n') + '\n'
}

function main() {
  let opts
  try {
    opts = parseArgs(process.argv)
  } catch (err) {
    console.error(`funnel-report: ${err.message}`)
    process.exit(2)
  }
  if (opts.help || !opts.input) {
    console.log(`Usage: node scripts/funnel-report.mjs <events.json> [--group page|campaign|placement|all] [--json] [--out file]`)
    process.exit(opts.help ? 0 : 2)
  }

  let summary
  try {
    summary = summarizeEvents(loadEvents(opts.input), opts.group)
  } catch (err) {
    console.error(`funnel-report: ${err.message}`)
    process.exit(1)
  }

  const output = opts.json ? JSON.stringify(summary, null, 2) + '\n' : renderMarkdown(summary)
  if (opts.out) {
    writeFileSync(resolve(opts.out), output)
    console.log(`funnel-report: wrote ${opts.out}`)
  } else {
    process.stdout.write(output)
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) main()

#!/usr/bin/env node
// report-snapshot — compute the reproducible Fontist registry + Unicode
// snapshot used by the State of the font supply chain report and its
// quarterly follow-ups.
//
// Usage:
//   node scripts/report-snapshot.mjs            # markdown table
//   node scripts/report-snapshot.mjs --json     # JSON (machine-readable)
//   node scripts/report-snapshot.mjs --out reports/2027-Q1-snapshot.json
//
// Inputs are the same generated data files the site builds from:
//   public/formulas-data.json  (fontist/formulas v5)
//   public/unicode-version.json (this repo's Unicode dataset manifest)
// Run `npm run fetch-data` (or `npm run build`) first if they are missing.

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))

function readJson(path) {
  return JSON.parse(readFileSync(resolve(root, path), 'utf8'))
}

function tally(items, key) {
  const out = {}
  for (const item of items) {
    const value = item[key] || 'unknown'
    out[value] = (out[value] || 0) + 1
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])))
}

export function computeSnapshot(formulas, unicodeVersion) {
  const families = formulas.reduce((sum, f) => sum + (f.familyCount || 0), 0)
  const styles = formulas.reduce((sum, f) => sum + (f.styleCount || 0), 0)
  return {
    totalFormulas: formulas.length,
    totalFamilies: families,
    totalStyles: styles,
    bySource: tally(formulas, 'sourceType'),
    byLicenseCategory: tally(formulas, 'licenseCategory'),
    unicode: unicodeVersion
      ? {
          version: unicodeVersion.version,
          blockCount: unicodeVersion.blockCount,
          charCount: unicodeVersion.charCount,
          generatedAt: unicodeVersion.generatedAt,
        }
      : null,
  }
}

export function renderMarkdown(snapshot) {
  const rows = (obj) =>
    Object.entries(obj)
      .map(([k, v]) => `| ${k} | ${v} |`)
      .join('\n')
  const lines = [
    '### Fontist registry snapshot',
    '',
    `- Formulas: **${snapshot.totalFormulas.toLocaleString()}**`,
    `- Families: **${snapshot.totalFamilies.toLocaleString()}**`,
    `- Styles: **${snapshot.totalStyles.toLocaleString()}**`,
    '',
    '| Source | Formulas |',
    '| --- | ---: |',
    rows(snapshot.bySource),
    '',
    '| License category | Formulas |',
    '| --- | ---: |',
    rows(snapshot.byLicenseCategory),
  ]
  if (snapshot.unicode) {
    lines.push(
      '',
      '### Unicode dataset',
      '',
      `- Version: **${snapshot.unicode.version}**`,
      `- Blocks: **${snapshot.unicode.blockCount}**`,
      `- Assigned records in site dataset: **${snapshot.unicode.charCount.toLocaleString()}**`,
      `- Generated at: ${snapshot.unicode.generatedAt}`,
    )
  }
  return lines.join('\n') + '\n'
}

function parseArgs(argv) {
  const opts = { json: false, out: null, help: false }
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') opts.json = true
    else if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--out') opts.out = argv[++i]
    else if (arg.startsWith('--out=')) opts.out = arg.slice('--out='.length)
    else throw new Error(`unknown option: ${arg}`)
  }
  return opts
}

function main() {
  let opts
  try {
    opts = parseArgs(process.argv)
  } catch (err) {
    console.error(`report-snapshot: ${err.message}`)
    process.exit(2)
  }
  if (opts.help) {
    console.log(`Usage: node scripts/report-snapshot.mjs [--json] [--out file]`)
    process.exit(0)
  }
  for (const file of ['public/formulas-data.json', 'public/unicode-version.json']) {
    if (!existsSync(resolve(root, file))) {
      console.error(`report-snapshot: missing ${file} — run \`npm run fetch-data\` or \`npm run build\` first`)
      process.exit(1)
    }
  }
  const formulas = readJson('public/formulas-data.json')
  const unicode = readJson('public/unicode-version.json')
  const snapshot = computeSnapshot(formulas, unicode)
  const output = opts.json ? JSON.stringify(snapshot, null, 2) + '\n' : renderMarkdown(snapshot)
  if (opts.out) {
    writeFileSync(resolve(opts.out), output)
    console.log(`report-snapshot: wrote ${opts.out}`)
  } else {
    process.stdout.write(output)
  }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) main()

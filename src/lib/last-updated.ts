// Last-updated metadata is generated at build time by
// scripts/gen-last-updated.mjs (git commit dates, keyed by route).
// Pages call lastUpdatedFor(route) during Astro's build/prerender.

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

type LastUpdatedMap = Record<string, string>

let cache: LastUpdatedMap | null = null

function load(): LastUpdatedMap {
  if (cache) return cache
  try {
    const raw = readFileSync(resolve(process.cwd(), 'public/data/last-updated.json'), 'utf8')
    const parsed = JSON.parse(raw)
    cache = parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    cache = {}
  }
  return cache
}

export function lastUpdatedFor(route: string): string | undefined {
  const date = load()[route]
  return /^\d{4}-\d{2}-\d{2}$/.test(date || '') ? date : undefined
}

export function formatLastUpdated(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

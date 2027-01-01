import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { computeSnapshot, renderMarkdown } from '../report-snapshot.mjs'

const FORMULAS = [
  { familyCount: 2, styleCount: 4, sourceType: 'google', licenseCategory: 'open_source' },
  { familyCount: 1, styleCount: 2, sourceType: 'google', licenseCategory: 'open_source' },
  { familyCount: 3, styleCount: 5, sourceType: 'macos', licenseCategory: 'platform_restricted' },
  { familyCount: 1, styleCount: 1, sourceType: 'manual', licenseCategory: 'unknown' },
]
const UNICODE = {
  version: '18.0.0',
  blockCount: 353,
  charCount: 172873,
  generatedAt: '2027-01-01T00:00:00.000Z',
}

describe('report-snapshot', () => {
  it('aggregates formulas, sources, licenses, and Unicode metadata', () => {
    const snap = computeSnapshot(FORMULAS, UNICODE)
    assert.deepEqual(snap, {
      totalFormulas: 4,
      totalFamilies: 7,
      totalStyles: 12,
      bySource: { google: 2, macos: 1, manual: 1 },
      byLicenseCategory: { open_source: 2, platform_restricted: 1, unknown: 1 },
      unicode: {
        version: '18.0.0',
        blockCount: 353,
        charCount: 172873,
        generatedAt: '2027-01-01T00:00:00.000Z',
      },
    })
  })

  it('renders markdown tables sorted by count then name', () => {
    const md = renderMarkdown(computeSnapshot(FORMULAS, UNICODE))
    assert.match(md, /Formulas: \*\*4\*\*/)
    assert.match(md, /\| google \| 2 \|/)
    assert.match(md, /- Version: \*\*18\.0\.0\*\*/)
  })
})

import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { PUBLISHERS, PUBLISHER_BY_SLUG, findPublisher, publisherMatches } from '../publishers.ts'

describe('publishers data', () => {
  it('has unique kebab-case slugs and required fields', () => {
    const seen = new Set<string>()
    for (const p of PUBLISHERS) {
      assert.match(p.slug, /^[a-z0-9][a-z0-9-]*$/, `bad slug ${p.slug}`)
      assert.ok(!seen.has(p.slug), `duplicate slug ${p.slug}`)
      seen.add(p.slug)
      assert.ok(p.name.trim(), `${p.slug}: name`)
      assert.ok(p.description.trim(), `${p.slug}: description`)
      assert.match(p.homepage, /^https?:\/\//, `${p.slug}: homepage`)
      assert.equal(PUBLISHER_BY_SLUG[p.slug], p)
      assert.equal(findPublisher(p.slug), p)
    }
  })

  it('gives each publisher exactly one matching rule', () => {
    const claimed = new Map<string, string>()
    for (const p of PUBLISHERS) {
      if (p.kind === 'source') {
        assert.ok(p.sourceType, `${p.slug}: sourceType required`)
        assert.ok(['google', 'sil'].includes(p.sourceType!), `${p.slug}: unexpected sourceType`)
        assert.equal(p.formulaSlugs, undefined, `${p.slug}: source publisher should not list slugs`)
      } else if (p.kind === 'foundry') {
        assert.equal(p.sourceType, undefined, `${p.slug}: foundry should not set sourceType`)
        assert.ok(p.formulaSlugs && p.formulaSlugs.length > 0, `${p.slug}: formulaSlugs required`)
        for (const slug of p.formulaSlugs!) {
          const prev = claimed.get(slug)
          assert.equal(prev, undefined, `${p.slug}: formula ${slug} also claimed by ${prev}`)
          claimed.set(slug, p.slug)
        }
      } else {
        assert.fail(`${p.slug}: unknown kind ${p.kind}`)
      }
    }
  })

  it('matches formulas by sourceType or explicit slug', () => {
    const google = findPublisher('google-fonts')!
    assert.ok(google && publisherMatches(google, { slug: 'google/roboto', sourceType: 'google' }))
    assert.ok(!publisherMatches(google, { slug: 'sil/andika', sourceType: 'sil' }))

    const jetbrains = findPublisher('jetbrains')!
    assert.ok(jetbrains && publisherMatches(jetbrains, { slug: 'jetbrains_mono', sourceType: 'manual' }))
    assert.ok(!publisherMatches(jetbrains, { slug: 'inter', sourceType: 'manual' }))
  })
})

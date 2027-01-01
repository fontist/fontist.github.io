import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

import { FAQ_GROUPS, allFaqItems, stripHtml } from '../faq.ts'

const ROOT = process.cwd()

const STATIC_ROUTES = new Set([
  '/',
  '/guide',
  '/licenses',
  '/v1/formulas',
  '/integrations/github-actions',
])

function internalTargetExists(href: string): boolean {
  const path = href.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'
  if (href.startsWith('/schema/')) {
    return existsSync(resolve(ROOT, 'public', path.replace(/^\/+/, '')))
  }
  if (path.startsWith('/guide/use-cases/')) {
    const slug = path.slice('/guide/use-cases/'.length)
    return existsSync(resolve(ROOT, 'src/content/guide/use-cases', `${slug}.mdx`))
  }
  if (path.startsWith('/guide/')) {
    const slug = path.slice('/guide/'.length)
    return existsSync(resolve(ROOT, 'src/content/guide', `${slug}.mdx`))
  }
  return STATIC_ROUTES.has(path)
}

describe('FAQ data ("How do I $X?" page)', () => {
  it('has unique, kebab-case group and item anchors', () => {
    const ids = new Set<string>()
    for (const group of FAQ_GROUPS) {
      assert.match(group.id, /^[a-z][a-z0-9-]*$/, `bad group id ${group.id}`)
      assert.ok(!ids.has(group.id), `duplicate id ${group.id}`)
      ids.add(group.id)
      assert.ok(group.title.trim(), `${group.id}: title`)
      assert.ok(group.items.length >= 1, `${group.id}: items`)
      for (const item of group.items) {
        assert.match(item.id, /^[a-z][a-z0-9-]*$/, `bad item id ${item.id}`)
        assert.ok(!ids.has(item.id), `duplicate id ${item.id}`)
        ids.add(item.id)
      }
    }
  })

  it('asks every question in the "How do I …?" form', () => {
    for (const item of allFaqItems()) {
      assert.match(item.question, /^How do I .+\?$/, `question ${item.id}: ${item.question}`)
      assert.ok(stripHtml(item.answer).length >= 20, `${item.id}: answer too short`)
    }
  })

  it('resolves every internal link in an answer', () => {
    for (const item of allFaqItems()) {
      const hrefs = [...item.answer.matchAll(/href="([^"]+)"/g)].map((m) => m[1])
      for (const href of hrefs) {
        if (/^https:\/\//.test(href)) continue
        assert.ok(href.startsWith('/'), `${item.id}: unexpected href ${href}`)
        assert.ok(internalTargetExists(href), `${item.id}: broken internal link ${href}`)
      }
    }
  })

  it('strips markup to plain text for structured data', () => {
    const text = stripHtml('<p>Run <code>fontist install</code> &amp; go.</p>')
    assert.equal(text, 'Run fontist install & go.')
  })
})

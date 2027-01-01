import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const ROOT = process.cwd()
const SCHEMA_V5 = resolve(ROOT, 'public/schema/formula-v5.schema.json')
const SCHEMA_V6 = resolve(ROOT, 'public/schema/formula-v6.schema.json')
const GUIDE_MDX = resolve(ROOT, 'src/content/guide/formula-structure.mdx')

interface JsonSchema {
  $schema?: string
  $id?: string
  required?: string[]
  properties?: Record<string, JsonSchema>
  $defs?: Record<string, JsonSchema>
}

function load(path: string): JsonSchema {
  return JSON.parse(readFileSync(path, 'utf8')) as JsonSchema
}

/** Every declared property name in a schema: top-level + nested object defs. */
function schemaFieldNames(schema: JsonSchema): Set<string> {
  const names = new Set<string>()
  const visit = (node: JsonSchema) => {
    if (!node || typeof node !== 'object') return
    for (const [name, value] of Object.entries(node.properties ?? {})) {
      names.add(name)
      visit(value)
      if (value.items) visit(value.items)
      for (const branch of (value as { allOf?: JsonSchema[] }).allOf ?? []) visit(branch)
    }
    for (const def of Object.values(node.$defs ?? {})) visit(def)
    if (node.items) visit(node.items)
    for (const branch of (node as { anyOf?: JsonSchema[] }).anyOf ?? []) visit(branch)
    for (const branch of (node as { oneOf?: JsonSchema[] }).oneOf ?? []) visit(branch)
    if ((node as { additionalProperties?: unknown }).additionalProperties) {
      const ap = (node as { additionalProperties?: unknown }).additionalProperties
      if (typeof ap === 'object') visit(ap as JsonSchema)
    }
  }
  visit(schema)
  return names
}

describe('formula JSON schemas (fontist/formulas#178 output)', () => {
  it('publishes v5 and v6 schemas at their canonical fontist.org ids', () => {
    assert.ok(existsSync(SCHEMA_V5), 'public/schema/formula-v5.schema.json missing')
    assert.ok(existsSync(SCHEMA_V6), 'public/schema/formula-v6.schema.json missing')
    for (const [path, version] of [[SCHEMA_V5, 5], [SCHEMA_V6, 6]] as const) {
      const schema = load(path)
      assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema')
      assert.equal(schema.$id, `https://fontist.org/schema/formula-v${version}.schema.json`)
      assert.equal(schema.properties?.schema_version?.const, version)
      assert.deepEqual(schema.required, ['schema_version', 'resources'])
    }
  })

  it('documents every property of the v5 schema in the guide', () => {
    const schema = load(SCHEMA_V5)
    const mdx = readFileSync(GUIDE_MDX, 'utf8')
    const missing = [...schemaFieldNames(schema)].filter(
      (name) => !new RegExp('`' + name + '`').test(mdx),
    )
    assert.deepEqual(missing, [], `v5 schema fields missing from guide: ${missing.join(', ')}`)
  })

  it('documents every v6-only property in the guide', () => {
    const v6Fields = schemaFieldNames(load(SCHEMA_V6))
    const v5Fields = schemaFieldNames(load(SCHEMA_V5))
    const additions = [...v6Fields].filter((name) => !v5Fields.has(name))
    assert.ok(additions.includes('unicode') && additions.includes('opentype_features'))
    const mdx = readFileSync(GUIDE_MDX, 'utf8')
    const missing = additions.filter((name) => !new RegExp('`' + name + '`').test(mdx))
    assert.deepEqual(missing, [], `v6 schema fields missing from guide: ${missing.join(', ')}`)
  })

  it('links both published schema URLs from the guide', () => {
    const mdx = readFileSync(GUIDE_MDX, 'utf8')
    assert.ok(mdx.includes('/schema/formula-v5.schema.json'))
    assert.ok(mdx.includes('/schema/formula-v6.schema.json'))
  })
})

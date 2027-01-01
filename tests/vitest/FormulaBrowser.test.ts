import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, h, Suspense, nextTick } from 'vue'

vi.mock('../../src/lib/formulas/loader', () => ({
  loadAllFormulas: vi.fn(async () => [
    {
      name: 'Roboto',
      formulaName: 'roboto',
      slug: 'google/roboto',
      familyCount: 1,
      styleCount: 6,
      familyNames: ['Roboto'],
      sourceType: 'google',
      platforms: [],
      licenseType: 'ofl',
      licenseCategory: 'open_source',
      licenseName: 'SIL Open Font License 1.1',
    },
    {
      name: 'Andika',
      formulaName: 'andika',
      slug: 'sil/andika',
      familyCount: 1,
      styleCount: 4,
      familyNames: ['Andika'],
      sourceType: 'sil',
      platforms: [],
      licenseType: 'ofl',
      licenseCategory: 'open_source',
      licenseName: 'SIL Open Font License 1.1',
    },
  ]),
}))

async function mountBrowser() {
  const FormulaBrowser = (await import('../../src/components/FormulaBrowser.vue')).default
  const host = defineComponent({
    render() {
      return h(Suspense, null, { default: () => h(FormulaBrowser) })
    },
  })
  const w = mount(host)
  await flushPromises()
  await new Promise((r) => setTimeout(r, 20))
  await nextTick()
  return w
}

function chipTexts(w: ReturnType<typeof mount>, onOnly = false) {
  return w
    .findAll(onOnly ? '.chip.on' : '.chip')
    .map((c) => c.text().replace(/\s+/g, ' ').trim())
}

describe('FormulaBrowser — URL filter deep links', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/v1/formulas')
  })

  it('defaults to All filters and shows the full count', async () => {
    const w = await mountBrowser()
    expect(chipTexts(w, true)).toEqual(['All 2', 'All 2'])
    expect(w.find('.result-count').text()).toBe('2 families (2 formulas)')
  })

  it('preselects the source chip from ?source=sil', async () => {
    window.history.replaceState({}, '', '/v1/formulas?source=sil')
    const w = await mountBrowser()
    const on = chipTexts(w, true)
    expect(on).toContain('SIL 1')
    // license stays All; only the source All chip is deselected
    expect(on.filter((t) => t === 'All 2')).toHaveLength(1)
    expect(w.text()).toContain('Andika')
    expect(w.text()).not.toContain('Roboto')
  })

  it('preselects the license chip from ?license=ofl', async () => {
    window.history.replaceState({}, '', '/v1/formulas?license=ofl')
    const w = await mountBrowser()
    expect(chipTexts(w, true)).toContain('OFL 2')
  })

  it('writes clicked filters back to the URL', async () => {
    const w = await mountBrowser()
    const silChip = w.findAll('.chip').find((c) => c.text().trim().startsWith('SIL'))!
    await silChip.trigger('click')
    await flushPromises()
    expect(window.location.search).toBe('?source=sil')
    expect(w.find('.result-count').text()).toBe('1 families (1 formulas)')
  })
})

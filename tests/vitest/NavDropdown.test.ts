import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'

import NavDropdown from '../../src/components/NavDropdown.vue'
import { NAV_MENUS } from '../../src/lib/site-ia'

const solutions = NAV_MENUS.find((m) => m.id === 'solutions')!

describe('NavDropdown — grouped navigation structure', () => {
  it('renders the trigger label and every group heading', () => {
    const w = mount(NavDropdown, {
      props: { label: solutions.label, groups: solutions.groups, currentPath: '/use-cases' },
    })
    expect(w.find('.nd-trigger').text()).toContain(solutions.label)
    expect(w.findAll('.nd-heading').length).toBe(solutions.groups.length)
  })

  it('renders every link with its href and sub-label', () => {
    const w = mount(NavDropdown, {
      props: { label: solutions.label, groups: solutions.groups, currentPath: '/use-cases' },
    })
    const links = w.findAll('.nd-link')
    const expected = solutions.groups.flatMap((g) => g.links)
    expect(links.length).toBe(expected.length)
    for (const item of expected) {
      const el = links.find((l) => l.attributes('href') === item.href)
      expect(el, item.href).toBeTruthy()
      expect(el!.text()).toContain(item.label)
    }
  })

  it('marks the active menu and active link from currentPath', () => {
    const w = mount(NavDropdown, {
      props: { label: solutions.label, groups: solutions.groups, currentPath: '/use-cases/ci' },
    })
    expect(w.find('.nd-trigger').classes()).toContain('text-accent')
    const active = w.findAll('.nd-link--active')
    expect(active.length).toBe(1)
    expect(active[0].attributes('href')).toBe('/use-cases/ci')
  })

  it('toggles aria-expanded on trigger click', async () => {
    const w = mount(NavDropdown, {
      props: { label: solutions.label, groups: solutions.groups, currentPath: '/' },
    })
    const trigger = w.find('.nd-trigger')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    await trigger.trigger('click')
    expect(trigger.attributes('aria-expanded')).toBe('true')
  })

  it('renders the registry menu links', () => {
    const registry = NAV_MENUS.find((m) => m.id === 'registry')!
    const w = mount(NavDropdown, {
      props: { label: registry.label, groups: registry.groups, currentPath: '/' },
    })
    const hrefs = w.findAll('.nd-link').map((l) => l.attributes('href'))
    expect(hrefs).toEqual(['/v1/formulas', '/publishers', '/families', '/licenses', '/unicode', '/compare'])
  })
})

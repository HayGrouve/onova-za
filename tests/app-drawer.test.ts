import { describe, expect, it } from 'vitest'

import manifest from '@/app/manifest'
import {
  DRAWER_QUERY_PARAM,
  type DrawerGroup,
  type DrawerGroupId,
  type DrawerItem,
  drawerGroups,
} from '@/lib/app-drawer'
import { PROJECT_ICONS, type ProjectIcon } from '@/lib/project-icons'
import { projects } from '@/lib/projects'

describe('drawerGroups', () => {
  it('splits projects into Мои and За клиенти in registry order', () => {
    const groups: DrawerGroup[] = drawerGroups(projects)
    const ids: DrawerGroupId[] = groups.map((g) => g.id)
    expect(ids).toEqual(['own', 'client'])
    expect(groups.map((g) => g.title)).toEqual(['Мои', 'За клиенти'])

    const expectedOwn = projects
      .filter((p) => p.owner === 'own')
      .map((p) => p.slug)
    const expectedClient = projects
      .filter((p) => p.owner === 'client')
      .map((p) => p.slug)

    expect(groups[0].items.map((item) => item.slug)).toEqual(expectedOwn)
    expect(groups[1].items.map((item) => item.slug)).toEqual(expectedClient)
  })

  it('omits empty groups', () => {
    const ownOnly = projects.filter((p) => p.owner === 'own')
    expect(drawerGroups(ownOnly).map((g) => g.id)).toEqual(['own'])
    expect(drawerGroups([])).toEqual([])
  })

  it('links live projects externally and falls back to /proekti/<slug> without a live URL', () => {
    const items: DrawerItem[] = drawerGroups(projects).flatMap((g) => g.items)
    const bySlug = new Map(items.map((item) => [item.slug, item]))

    for (const p of projects) {
      const item = bySlug.get(p.slug)
      expect(item, p.slug).toBeDefined()
      if (!item) continue

      if (p.links.live) {
        expect(item.external, p.slug).toBe(true)
        expect(item.href, p.slug).toBe(p.links.live)
        expect(item.hint, p.slug).toBeUndefined()
        expect(item.actionLabel, p.slug).toBe(`Отвори онова за ${p.za}`)
      } else {
        expect(item.external, p.slug).toBe(false)
        expect(item.href, p.slug).toBe(`/proekti/${p.slug}`)
        expect(item.actionLabel, p.slug).toContain(`Повече за онова за ${p.za}`)
      }
    }

    expect(bySlug.get('dictum')).toMatchObject({
      external: false,
      href: '/proekti/dictum',
      hint: 'Десктоп',
      actionLabel: 'Повече за онова за приказките (десктоп)',
    })
    expect(bySlug.get('ilindenche')).toMatchObject({
      external: false,
      href: '/proekti/ilindenche',
      hint: 'В правене',
      actionLabel: 'Повече за онова за детската градина (в правене)',
    })
  })

  it('gives every project a valid icon from PROJECT_ICONS and stays JSON-serializable', () => {
    const allowed = new Set<ProjectIcon>(PROJECT_ICONS)
    const groups = drawerGroups(projects)

    for (const p of projects) {
      expect(allowed.has(p.icon), p.slug).toBe(true)
    }

    expect(JSON.parse(JSON.stringify(groups))).toEqual(groups)
  })
})

describe('manifest', () => {
  it('configures an installable standalone PWA opening the drawer', () => {
    const m = manifest()
    expect(m.id).toBe('/')
    expect(m.scope).toBe('/')
    expect(m.display).toBe('standalone')
    expect(m.start_url).toBe(`/?${DRAWER_QUERY_PARAM}=1`)
    expect(m.background_color).toBe('#f5f7f9')
    expect(m.theme_color).toBe('#f5f7f9')

    expect(m.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        }),
        expect.objectContaining({
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        }),
        expect.objectContaining({
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        }),
      ]),
    )
  })
})

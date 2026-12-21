import { clampChroma, wcagContrast } from 'culori'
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

// The sheet is lit from behind in its projects' hues
// (app-drawer.module.css, --cloud). Painted at full strength, with nothing
// of the sheet showing through, the light is still a wash: the group titles
// on it, in --muted-foreground, keep 4.5:1 for every hue a project can have.
// The same colours as globals.css and the stylesheet.
describe('the light behind the sheet', () => {
  const cloud = (l: number, c: number, h: number) =>
    clampChroma({ mode: 'oklch' as const, l, c, h }, 'oklch')
  const allowedHues = Array.from({ length: 360 }, (_, h) => h).filter(
    (h) => h < 270 || h > 320,
  )

  it('keeps the quiet text readable for every hue, light and dark', () => {
    const failing = allowedHues.filter((h) => {
      const light = wcagContrast('#54585f', cloud(0.9, 0.085, h))
      const dark = wcagContrast('#a0a5ac', cloud(0.32, 0.09, h))
      return light < 4.5 || dark < 4.5
    })
    expect(failing).toEqual([])
  })
})

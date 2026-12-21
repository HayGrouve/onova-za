import { readFileSync } from 'node:fs'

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

// The sheet and its tab are frosted glass (app-drawer.module.css): --raised
// with some of it taken away, over whatever the page shows, blurred and
// saturated. The text on them has to hold on any page, so every colour a
// page can show is put behind the glass here, black to white, and the worst
// of them still has to give 4.5:1. A blur only averages what is behind, so
// it cannot make anything these do not cover.
//
// The amounts are read from the stylesheet, the frost and the colours are
// globals.css's.
describe('the glass', () => {
  type Rgb = [number, number, number]
  const css = readFileSync(
    'src/components/app-drawer/app-drawer.module.css',
    'utf8',
  )
  const themes = ['light', 'dark'] as const
  const RAISED: Record<string, Rgb> = {
    light: [251, 252, 253],
    dark: [21, 25, 28],
  }
  const FOREGROUND = { light: '#101419', dark: '#eceff1' }

  // "--name: light-dark(a, b)" as [a, b], each as the stylesheet wrote it.
  function pair(name: string, value: RegExp) {
    const declared = new RegExp(`--${name}:\\s*light-dark\\(([^;]+);`).exec(css)
    const found = [...(declared?.[1] ?? '').matchAll(value)]
    expect(found, `--${name}`).toHaveLength(2)
    return found
  }
  const glass = (name: string) =>
    pair(name, /var\(--raised\)\s+(\d+)%,\s*transparent/g).map(
      (m) => Number(m[1]) / 100,
    )
  const scrim = pair(
    'drawer-scrim',
    /rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/g,
  ).map((m) => ({
    rgb: [Number(m[1]), Number(m[2]), Number(m[3])] as Rgb,
    alpha: Number(m[4]),
  }))
  const saturation = Number(
    /--drawer-frost:[^;]*saturate\(([\d.]+)\)/.exec(
      readFileSync('src/app/globals.css', 'utf8'),
    )?.[1],
  )

  const over = (top: Rgb, alpha: number, under: Rgb) =>
    top.map((c, i) => c * alpha + under[i] * (1 - alpha)) as Rgb
  // The filter's own matrix (Filter Effects, saturate), clamped as it is.
  function saturate([r, g, b]: Rgb, s: number): Rgb {
    const grey = 0.213 * r + 0.715 * g + 0.072 * b
    return [r, g, b].map((c) =>
      Math.min(255, Math.max(0, grey + s * (c - grey))),
    ) as Rgb
  }
  const contrast = (text: string, [r, g, b]: Rgb) =>
    wcagContrast(text, { mode: 'rgb', r: r / 255, g: g / 255, b: b / 255 })

  const steps = Array.from({ length: 18 }, (_, n) => n * 15)
  const pages: Rgb[] = steps.flatMap((r) =>
    steps.flatMap((g) => steps.map((b): Rgb => [r, g, b])),
  )

  it('reads its numbers from the stylesheet', () => {
    expect(saturation).toBeGreaterThan(0)
  })

  it('keeps the text on the sheet at 4.5:1 over any page', () => {
    const amounts = glass('sheet-glass')
    themes.forEach((theme, t) => {
      const worst = Math.min(
        ...pages.map((page) => {
          const behind = saturate(
            over(scrim[t].rgb, scrim[t].alpha, page),
            saturation,
          )
          return contrast(
            FOREGROUND[theme],
            over(RAISED[theme], amounts[t], behind),
          )
        }),
      )
      expect(worst, theme).toBeGreaterThanOrEqual(4.5)
    })
  })

  // The за-фраза that fills the blank in the header is in its project's
  // --tint (globals.css) at 28px and 800: large text, 3:1. The header has
  // more frost under it for this.
  it('keeps a за-фраза in the header at 3:1 over any page, for every hue', () => {
    const sheet = glass('sheet-glass')
    const head = glass('head-glass')
    const tint = (h: number) => [
      clampChroma({ mode: 'oklch' as const, l: 0.5, c: 0.17, h }, 'oklch'),
      clampChroma({ mode: 'oklch' as const, l: 0.76, c: 0.14, h }, 'oklch'),
    ]
    const hues = Array.from({ length: 360 }, (_, h) => h).filter(
      (h) => h < 270 || h > 320,
    )
    themes.forEach((theme, t) => {
      // The two a page can do worst with: nothing darker, nothing lighter.
      const grounds = (
        [
          [0, 0, 0],
          [255, 255, 255],
        ] as Rgb[]
      ).map((page) =>
        over(
          RAISED[theme],
          head[t],
          over(
            RAISED[theme],
            sheet[t],
            saturate(over(scrim[t].rgb, scrim[t].alpha, page), saturation),
          ),
        ),
      )
      const failing = hues.filter((h) =>
        grounds.some(
          (ground) =>
            wcagContrast(tint(h)[t], {
              mode: 'rgb',
              r: ground[0] / 255,
              g: ground[1] / 255,
              b: ground[2] / 255,
            }) < 3,
        ),
      )
      expect(failing, theme).toEqual([])
    })
  })

  it('keeps the word on the tab at 4.5:1 over any page', () => {
    const amounts = glass('tab-glass')
    themes.forEach((theme, t) => {
      const worst = Math.min(
        ...pages.map((page) =>
          contrast(
            FOREGROUND[theme],
            over(RAISED[theme], amounts[t], saturate(page, saturation)),
          ),
        ),
      )
      expect(worst, theme).toBeGreaterThanOrEqual(4.5)
    })
  })
})

// The project under the pointer puts a glow of its own hue in the glass
// (app-drawer.module.css, --glow). Painted at full strength, with nothing of
// the sheet showing through, it is still a wash: text in --muted-foreground,
// quieter than anything that stands on the sheet, keeps 4.5:1 on it for
// every hue a project can have. The same colours as globals.css and the
// stylesheet.
describe('the glow under the pointer', () => {
  const glow = (l: number, c: number, h: number) =>
    clampChroma({ mode: 'oklch' as const, l, c, h }, 'oklch')
  const allowedHues = Array.from({ length: 360 }, (_, h) => h).filter(
    (h) => h < 270 || h > 320,
  )

  it('keeps text readable for every hue, light and dark', () => {
    const failing = allowedHues.filter((h) => {
      const light = wcagContrast('#54585f', glow(0.9, 0.085, h))
      const dark = wcagContrast('#a0a5ac', glow(0.32, 0.09, h))
      return light < 4.5 || dark < 4.5
    })
    expect(failing).toEqual([])
  })
})

import { describe, expect, it } from 'vitest'

import { boardRows, heroProjects } from '@/lib/board'
import { englishMailto, mailto, siteRequestMailto } from '@/lib/contact'
import { baseOf } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'
import { projects } from '@/lib/projects'
import { SILHOUETTES } from '@/lib/silhouettes'
import { site } from '@/lib/site'
import { naturalWidth, stretch } from '@/lib/stretch'

// Only the fields the board reads; the rest of a Project does not matter.
function make(
  slug: string,
  extra: {
    owner?: Project['owner']
    status?: Project['status']
    akaunt?: boolean
    za?: string
    frame?: 'phone' | 'browser' | false
  } = {},
): Project {
  const { frame = 'phone' } = extra
  return {
    slug,
    za: extra.za ?? slug,
    owner: extra.owner ?? 'own',
    status: extra.status ?? 'live',
    akaunt: extra.akaunt ? { subdomain: slug } : undefined,
    silhouette: 'box',
    cover: frame
      ? {
          frame,
          src:
            frame === 'phone'
              ? { width: 390, height: 844 }
              : { width: 1440, height: 900 },
        }
      : undefined,
  } as unknown as Project
}

const slugs = (list: readonly Project[]) => list.map((p) => p.slug)

describe('silhouettes', () => {
  // The schema makes every project name one; two projects with the same
  // shape could not be told apart on the rack.
  it('gives every project a shape of its own', () => {
    const names = projects.map((p) => p.silhouette)
    expect(new Set(names).size).toBe(names.length)
    for (const name of names) expect(SILHOUETTES).toHaveProperty(name)
  })

  it('keeps the box for what has no shape yet', () => {
    expect(projects.map((p) => p.silhouette)).not.toContain('box')
  })

  it('hangs a screen at most 3 degrees crooked, clear of half the shape', () => {
    for (const p of projects) {
      if (!p.cover) continue
      const { w, h, phone, wide } = SILHOUETTES[p.silhouette]
      const spot = p.cover.frame === 'phone' ? phone : wide
      expect(Math.abs(spot.tilt), p.slug).toBeLessThanOrEqual(3)
      // Images are stubs here, so the usual phone and laptop.
      const height = spot.w * (p.cover.frame === 'phone' ? 2.17 : 0.66)
      const across = Math.min(w, spot.x + spot.w) - Math.max(0, spot.x)
      const down = Math.min(h, spot.y + height) - Math.max(0, spot.y)
      expect((across * down) / (w * h), p.slug).toBeLessThan(0.5)
    }
  })
})

describe('baseOf', () => {
  it('finds the lowest point of a path, H and arcs included', () => {
    expect(baseOf('M4 6L20 6V90H4ZM8 8A3 3 0 0 1 11 100L9 12Z')).toBe(100)
    expect(baseOf('M4 6H200V90H4Z')).toBe(90)
  })

  // A shape stands on the edge of a plate by this number.
  it('is inside every shape, near its foot', () => {
    for (const [name, { h, d }] of Object.entries(SILHOUETTES)) {
      expect(baseOf(d), name).toBeLessThanOrEqual(h)
      expect(baseOf(d), name).toBeGreaterThan(h * 0.9)
    }
  })
})

describe('boardRows', () => {
  const kinds = ['phone', 'browser', false] as const
  const mixed = (n: number) =>
    Array.from({ length: n }, (_, i) =>
      make(`p${i}`, { frame: kinds[(i * 2) % 3] }),
    )

  it('hangs every project once, and every row fills the board', () => {
    for (let n = 1; n <= 16; n++) {
      const rows = boardRows(mixed(n))
      const hung = rows.flat().map((p) => p.project.slug)
      expect(hung.sort(), `${n}`).toEqual(slugs(mixed(n)).sort())
      for (const row of rows) {
        const full = row.reduce((sum, p) => sum + p.share, 0)
        expect(full, `${n}`).toBeCloseTo(1)
      }
    }
  })

  it('puts a big screen and a small one in a row, turning which is first', () => {
    const rows = boardRows([
      make('a'),
      make('b', { frame: 'browser' }),
      make('c'),
      make('d', { frame: 'browser' }),
    ])
    expect(rows.map((row) => slugs(row.map((p) => p.project)))).toEqual([
      ['a', 'b'],
      ['d', 'c'],
    ])
  })

  it('has nothing to hang without projects', () => {
    expect(boardRows([])).toEqual([])
  })
})

describe('heroProjects', () => {
  it('takes own work with a screenshot and a one-word noun, Акаунт first', () => {
    const list = [
      make('a'),
      make('b', { akaunt: true }),
      make('c', { frame: false }),
      make('d', { owner: 'client' }),
      make('e', { status: 'archived' }),
      make('f', { za: 'две думи' }),
      make('g', { akaunt: true }),
    ]
    expect(slugs(heroProjects(list))).toEqual(['b', 'g', 'a'])
    expect(heroProjects(list, 2)).toHaveLength(2)
  })
})

describe('stretch', () => {
  it('stays inside the width axis', () => {
    expect(stretch('и', 6.4)).toBe(200)
    expect(stretch('непоколебимите', 6.4)).toBe(50)
  })

  it('is 100% at a word’s own width, and wider for a wider blank', () => {
    expect(stretch('сметката', naturalWidth('сметката'))).toBe(100)
    expect(stretch('кафето', 6.4)).toBeGreaterThan(stretch('клиентите', 6.4))
  })
})

describe('the letters to me', () => {
  // The visitor signs them, so they are begun in the visitor's voice: lines
  // to finish, not questions put to me.
  it.each([
    {
      href: siteRequestMailto,
      subject: 'Искам сайт',
      lines: [
        'Здравей, Цветомир!',
        'Занимавам се с:',
        'На сайта хората трябва да могат да:',
        'Сегашният ми сайт или страница:',
        'Трябва ми до (ако има срок):',
      ],
    },
    {
      href: englishMailto,
      subject: 'Hello from your site',
      lines: [
        'Hi Tsvetomir,',
        'Who I am and what I need:',
        'A site or job post to look at:',
      ],
    },
  ])('$subject', ({ href, subject, lines }) => {
    const [address, query] = href.split('?')
    expect(address).toBe(mailto)
    expect(address).toBe(`mailto:${site.author.email}`)
    // Percent-encoded all through: a mail app reads "+" as a plus, and line
    // breaks in a body are CRLF (RFC 6068).
    expect(query).not.toMatch(/[+\s]/)
    const params = new URLSearchParams(query)
    expect(params.get('subject')).toBe(subject)
    const body = params.get('body') ?? ''
    expect(body.split('\r\n').filter(Boolean)).toEqual(lines)
    expect(body.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/)
  })
})

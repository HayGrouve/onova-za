import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { NOUN_EMS, nounStyle, WIDEST } from '@/components/board/noun'
import { boardRows, COLUMNS, heroProjects } from '@/lib/board'
import { englishMailto, mailto, siteRequestMailto } from '@/lib/contact'
import { baseOf, phoneCover } from '@/lib/hanging'
import type { Project } from '@/lib/project-schema'
import { projects } from '@/lib/projects'
import { SILHOUETTES } from '@/lib/silhouettes'
import { site } from '@/lib/site'
import { fit, naturalWidth, stretch, widthAt } from '@/lib/stretch'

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

  // Measured on the paint itself, not on the box around it: a tent fills
  // half of its box. Images are stubs here, so the usual phone and laptop.
  it('hangs a screen at most 3 degrees crooked, over less than half of the paint', async () => {
    for (const p of projects) {
      const shape = SILHOUETTES[p.silhouette]
      const { data, info } = await sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${shape.w}" height="${shape.h}"><path d="${shape.d}"/></svg>`,
        ),
      )
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
      for (const shot of [p.cover, phoneCover(p)]) {
        if (!shot) continue
        const kind = shot.frame === 'phone' ? 'phone' : 'wide'
        const { x, y, w, tilt } = shape[kind]
        expect(Math.abs(tilt), p.slug).toBeLessThanOrEqual(3)
        const h = w * (kind === 'phone' ? 844 / 390 : 900 / 1440)
        // Turned around the middle of its top edge (hanging.module.css).
        const turn = (tilt * Math.PI) / 180
        let paint = 0
        let covered = 0
        for (let i = 0; i < info.width * info.height; i++) {
          if (data[i * info.channels + 3] < 128) continue
          paint++
          const dx = (i % info.width) - (x + w / 2)
          const dy = Math.floor(i / info.width) - y
          const across = dx * Math.cos(turn) + dy * Math.sin(turn)
          const down = dy * Math.cos(turn) - dx * Math.sin(turn)
          if (Math.abs(across) <= w / 2 && down >= 0 && down <= h) covered++
        }
        expect(covered / paint, `${p.slug} ${kind}`).toBeLessThan(0.5)
      }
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

describe('phoneCover', () => {
  const src = { src: '/a.webp', width: 780, height: 1688 }
  const shot = (alt: string, extra = {}) => ({
    src,
    alt,
    frame: 'browser' as const,
    ...extra,
  })
  const onPhone = (alt: string) => ({ onPhone: { src, alt, caption: '' } })

  it('hangs the marked screen, or its own page on a phone, before the cover’s', () => {
    const cover = shot('cover', onPhone('cover on a phone'))
    const marked = (extra: object) =>
      phoneCover({
        cover,
        screens: [shot('other'), shot('one', { hangsOnPhone: true, ...extra })],
      })
    expect(marked({ frame: 'phone' })?.alt).toBe('one')
    expect(marked(onPhone('one on a phone'))).toMatchObject({
      alt: 'one on a phone',
      frame: 'phone',
    })
    expect(phoneCover({ cover, screens: [shot('other')] })).toMatchObject({
      alt: 'cover on a phone',
      frame: 'phone',
    })
    expect(phoneCover({ cover: shot('cover'), screens: [] })).toBeUndefined()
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

  // Beside the shape they would stand far from a screen on its other side.
  it('keeps the words near a phone, whichever side of its shape it hangs on', () => {
    const shapes = Object.keys(SILHOUETTES) as Project['silhouette'][]
    const at = (left: boolean) =>
      shapes.find((s) => SILHOUETTES[s].phone.x <= 0 === left)
    for (const [left, layout] of [
      [true, 'tuck'],
      [false, 'side'],
    ] as const) {
      const silhouette = at(left)
      if (!silhouette) throw new Error('no such shape')
      const [[placed]] = boardRows([{ ...make('a'), silhouette }])
      expect(placed.layout, silhouette).toBe(layout)
    }
  })

  it('has nothing to hang without projects', () => {
    expect(boardRows([])).toEqual([])
  })

  // Its screen would fill the board, so board-item.module.css puts the words
  // beside it.
  it('says which one has a row to itself', () => {
    const three = [
      make('a'),
      make('b', { frame: 'browser' }),
      make('c', { frame: 'browser' }),
    ]
    const lone = (list: readonly Project[]) =>
      boardRows(list)
        .flat()
        .filter((p) => p.alone)
        .map((p) => p.project.slug)
    expect(lone(three)).toEqual(['c'])
    expect(lone(three.slice(0, 2))).toEqual([])
    expect(lone(three.slice(1, 2))).toEqual(['b'])
    expect(lone(projects.filter((p) => p.owner === 'own'))).toEqual([])
  })
})

// The same rows where there is room for two columns: a tablet and a small
// laptop.
describe('the fold of the board', () => {
  const kinds = ['phone', 'browser', false] as const
  const board = (frames: readonly (typeof kinds)[number][]) =>
    boardRows(frames.map((frame, i) => make(`p${i}`, { frame }))).flat()
  // Every board of up to four things, and some longer ones.
  const some = (n: number) =>
    Array.from({ length: Math.min(3 ** n, 100) }, (_, seed) =>
      Array.from({ length: n }, (_, i) => kinds[Math.floor(seed / 3 ** i) % 3]),
    )
  const boards = [1, 2, 3, 4, 5, 6, 9, 14].flatMap(some).map(board)

  it('fills the grid with no hole and nothing over another', () => {
    for (const placed of boards) {
      for (const room of ['narrow', 'roomy'] as const) {
        const taken = new Set<string>()
        let cells = 0
        let last = 0
        for (const { fold } of placed) {
          const { from, span } = fold[room]
          for (let r = fold.row; r < fold.row + fold.rows; r++) {
            last = Math.max(last, r)
            for (let c = from; c < from + span; c++) {
              cells++
              taken.add(`${r}:${c}`)
            }
          }
        }
        expect(taken.size).toBe(cells)
        expect(taken.size).toBe(last * COLUMNS)
      }
    }
  })

  // Down the left column, then down the right, and on to the next two: the
  // order of the page is the order the eye takes.
  it('keeps the order of the page', () => {
    for (const placed of boards) {
      let right = false
      let end = 0
      placed.forEach(({ fold }, i) => {
        const before = placed[i - 1]?.fold
        if (!before) return
        end = Math.max(end, before.row + before.rows - 1)
        right = before.at === 'right'
        if (fold.at === before.at && fold.row <= end) {
          expect(fold.row).toBe(before.row + before.rows)
        } else if (fold.at === 'right') {
          expect(right).toBe(false)
        } else {
          expect(fold.row).toBe(end + 1)
        }
      })
    }
  })

  it('never hangs more than two screens side by side, or one squeezed', () => {
    for (const placed of boards) {
      for (const { fold, kind } of placed) {
        if (fold.at === 'alone') continue
        expect(fold.narrow.span).toBeGreaterThanOrEqual(COLUMNS * 0.38 - 1)
        const beside = placed.filter(
          (p) =>
            p.fold.row < fold.row + fold.rows &&
            fold.row < p.fold.row + p.fold.rows,
        )
        if (kind !== 'bare') {
          expect(
            beside.filter((p) => p.kind !== 'bare').length,
          ).toBeLessThanOrEqual(2)
        }
      }
    }
  })

  it('stacks a bare outline with the screen that is less tall', () => {
    const [phone, bare, wide] = board(['phone', 'browser', false])
    expect([phone.kind, bare.kind, wide.kind]).toEqual(['tall', 'bare', 'wide'])
    expect(phone.fold).toMatchObject({ at: 'left', row: 1, rows: 2 })
    expect(bare.fold).toMatchObject({ at: 'right', row: 1, rows: 1 })
    expect(wide.fold).toMatchObject({ at: 'right', row: 2, rows: 1 })
  })

  it('lets one too many hang alone, and the rest big beside small', () => {
    const placed = board(['phone', 'browser', 'phone', 'browser', 'browser'])
    const alone = placed.filter((p) => p.fold.at === 'alone')
    expect(alone).toHaveLength(1)
    for (const left of placed.filter((p) => p.fold.at === 'left')) {
      const right = placed.find(
        (p) => p.fold.at === 'right' && p.fold.row === left.fold.row,
      )
      expect(right?.kind).not.toBe(left.kind)
    }
  })
})

describe('heroProjects', () => {
  it('takes own work with a screenshot and a one-word noun, Акаунт first, and one client', () => {
    const list = [
      make('a'),
      make('b', { akaunt: true }),
      make('c', { frame: false }),
      make('d', { owner: 'client' }),
      make('e', { status: 'archived' }),
      make('f', { za: 'две думи' }),
      make('g', { akaunt: true }),
      make('h', { owner: 'client' }),
    ]
    expect(slugs(heroProjects(list))).toEqual(['b', 'g', 'a', 'd'])
    // However few fit, the client is one of them.
    expect(slugs(heroProjects(list, 2))).toEqual(['b', 'd'])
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

// Every за-фраза the schema lets in stays inside its blank.
describe('fit', () => {
  const words = ['и', 'щ', 'ж', 'ю', 'о', 'Щ'].flatMap((letter) =>
    Array.from({ length: 27 }, (_, i) => letter.repeat(i + 2)),
  )
  const real = projects.flatMap((p) => [p.za, ...p.za.split(' ')])

  it('never lets a word out of its blank, at 2 to 28 letters', () => {
    for (const word of [...words, ...real, 'застраховките']) {
      const { at, scale } = fit(word, NOUN_EMS)
      expect(widthAt(word, at) * scale, word).toBeLessThanOrEqual(
        NOUN_EMS + 0.02,
      )
    }
  })

  // What is really painted. The face has one weight, so a letter opened too
  // far looks thin beside its neighbour.
  it('paints no word wider than its blank, and stretches none past the limit', () => {
    for (const word of [...words, ...real, 'застраховките']) {
      const { fontStretch, fontSize = '1em' } = nounStyle(word)
      const at = Number.parseFloat(fontStretch)
      expect(at, word).toBeLessThanOrEqual(WIDEST)
      expect(
        widthAt(word, at) * Number.parseFloat(fontSize),
        word,
      ).toBeLessThanOrEqual(NOUN_EMS + 0.02)
    }
    // A short one is set larger instead, a long one smaller.
    expect(
      Number.parseFloat(nounStyle('кафето').fontSize ?? ''),
    ).toBeGreaterThan(1)
    expect(nounStyle('клиентите').fontSize).toBeUndefined()
  })

  it('makes a word smaller only when the narrowest letters do not fit', () => {
    for (const word of [...words, ...real]) {
      const { at, scale } = fit(word, NOUN_EMS)
      if (scale < 1) expect(at, word).toBe(50)
    }
    expect(fit('клиентите', NOUN_EMS).scale).toBe(1)
    expect(fit('застраховките', NOUN_EMS).scale).toBeLessThan(1)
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

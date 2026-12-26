import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { NOUN_EMS, nounStyle, WIDEST } from '@/components/board/noun'
import { heroProject } from '@/lib/board'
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
    frame?: 'phone' | 'browser' | false
  } = {},
): Project {
  const { frame = 'phone' } = extra
  return {
    slug,
    owner: extra.owner ?? 'own',
    status: extra.status ?? 'live',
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

describe('silhouettes', () => {
  // The schema makes every project name one; two projects with the same
  // shape could not be told apart.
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

describe('heroProject', () => {
  it('is the first of my own that has a screenshot and is not archived', () => {
    const list = [
      make('a', { owner: 'client' }),
      make('b', { frame: false }),
      make('c', { status: 'archived' }),
      make('d'),
      make('e'),
    ]
    expect(heroProject(list)?.slug).toBe('d')
    expect(heroProject(list.slice(0, 3))).toBeUndefined()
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

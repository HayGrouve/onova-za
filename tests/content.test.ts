import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { clampChroma, wcagContrast } from 'culori'
import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'
import { phoneCover } from '@/lib/hanging'
import { projectSchema } from '@/lib/project-schema'
import { projects, relatedTo } from '@/lib/projects'
import { absolute, projectTitle } from '@/lib/seo'
import sitemap from '@/app/sitemap'

import { renamedSlugs } from '../next.config'

const folder = fileURLToPath(
  new URL('../src/content/projects', import.meta.url),
)

describe('project registry', () => {
  it('registers every project folder, under its own slug', () => {
    const folders = readdirSync(folder, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
    expect(registry.map((p) => p.slug).sort()).toEqual(folders)
  })

  it('suggests related projects that exist and are never the project itself', () => {
    for (const p of projects) {
      const related = relatedTo(p)
      expect(related).toHaveLength(3)
      expect(related.map((r) => r.slug)).not.toContain(p.slug)
    }
  })

  it('keeps every page title short enough for a search result', () => {
    const tooLong = projects
      .map((p) => `${projectTitle(p)} | онова за`)
      .filter((title) => title.length > 62)
    expect(tooLong).toEqual([])
  })

  // The English page hangs client work, and says what its pictures show.
  it('describes the pictures of client work in English', () => {
    for (const p of projects) {
      if (p.owner !== 'client' || !p.cover) continue
      expect(p.en.alt, p.slug).toBeTruthy()
    }
  })

  // The home page shows it in one size with the others, on a phone too, and
  // it flies from there to its page: it has to be the same picture.
  it('shows client work by one picture at every width', () => {
    for (const p of projects) {
      if (p.owner !== 'client') continue
      expect(phoneCover(p), p.slug).toBeUndefined()
    }
  })

  it('redirects old slugs to a project, never away from one', () => {
    const slugs = projects.map((p) => p.slug)
    for (const [from, to] of Object.entries(renamedSlugs)) {
      expect(slugs, from).not.toContain(from)
      expect(slugs, from).toContain(to)
    }
  })

  it('pairs За мен with the English page in the sitemap', () => {
    const pair = { bg: absolute('/za-men'), en: absolute('/en') }
    const paired = sitemap().filter((entry) => entry.alternates)
    expect(paired.map((entry) => entry.url).sort()).toEqual(
      Object.values(pair).sort(),
    )
    for (const entry of paired) {
      expect(entry.alternates?.languages).toEqual(pair)
    }
  })

  it('lists every project in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url)
    for (const p of projects) {
      expect(urls.some((u) => u.endsWith(`/proekti/${p.slug}`))).toBe(true)
    }
  })
})

// The same lightness and chroma as globals.css, so every hue stays readable.
const color = (l: number, c: number, h: number) =>
  clampChroma({ mode: 'oklch' as const, l, c, h }, 'oklch')

// Every hue the schema accepts, not only the ones in use today, so a new
// project can pick any allowed hue without a contrast check of its own.
const allowedHues = Array.from({ length: 360 }, (_, h) => h).filter(
  (h) => h < 270 || h > 320,
)

const passes = (h: number) => ({
  fillLight: wcagContrast(color(0.78, 0.12, h), '#0b2338'),
  fillDark: wcagContrast(color(0.72, 0.105, h), '#02121e'),
  tintLight: wcagContrast(color(0.86, 0.1, h), '#0b3a60'),
  tintDark: wcagContrast(color(0.8, 0.13, h), '#04192a'),
})

// A wash is a large area that carries the page's own text colours.
const onWash = (h: number) => ({
  inkLight: wcagContrast(color(0.94, 0.03, h), '#0b2338'),
  inkDark: wcagContrast(color(0.25, 0.028, h), '#eaf4fb'),
  mutedLight: wcagContrast(color(0.94, 0.03, h), '#42596c'),
  mutedDark: wcagContrast(color(0.25, 0.028, h), '#a6bfd1'),
})

describe('project colours', () => {
  it('every allowed hue passes contrast in both themes', () => {
    const failing = allowedHues.filter((h) => {
      const c = passes(h)
      return (
        c.fillLight < 7 ||
        c.fillDark < 7 ||
        c.tintLight < 4.5 ||
        c.tintDark < 4.5
      )
    })
    expect(failing).toEqual([])
  })

  it('keeps text readable on every wash in both themes', () => {
    const failing = allowedHues.filter((h) => {
      const c = onWash(h)
      return (
        c.inkLight < 12 ||
        c.inkDark < 12 ||
        c.mutedLight < 4.5 ||
        c.mutedDark < 4.5
      )
    })
    expect(failing).toEqual([])
  })
})

describe('project schema', () => {
  const valid = registry[0]

  it('accepts a real project', () => {
    expect(projectSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects empty alt text', () => {
    const broken = { ...valid, cover: { ...valid.cover, alt: '' } }
    expect(projectSchema.safeParse(broken).success).toBe(false)
  })

  it('rejects client details on own work', () => {
    const broken = { ...valid, client: { name: 'X' } }
    expect(projectSchema.safeParse(broken).success).toBe(false)
  })

  it('asks every project for a line in English', () => {
    const { en, ...without } = valid
    expect(projectSchema.safeParse(without).success).toBe(false)
    const with_ = (part: Partial<typeof en>) =>
      projectSchema.safeParse({ ...valid, en: { ...en, ...part } }).success
    expect(with_({})).toBe(true)
    expect(with_({ line: 'Снимаш бележката и всеки плаща своето.' })).toBe(
      false,
    )
    expect(with_({ za: 'The Bill' })).toBe(false)
    // The client's name is for client work only.
    expect(with_({ client: 'Somebody' })).toBe(false)
  })

  it('hangs one phone capture at most in place of the cover', () => {
    const screen = { ...valid.cover, frame: 'phone', hangsOnPhone: true }
    const ok = (screens: unknown[]) =>
      projectSchema.safeParse({ ...valid, screens }).success
    expect(ok([screen])).toBe(true)
    expect(ok([screen, screen])).toBe(false)
    const window = { ...screen, frame: 'browser' }
    expect(ok([window])).toBe(false)
    const { src, alt } = valid.cover!
    expect(ok([{ ...window, onPhone: { src, alt, caption: '' } }])).toBe(true)
  })

  it('rejects hues in the purple band', () => {
    expect(projectSchema.safeParse({ ...valid, hue: 290 }).success).toBe(false)
    expect(projectSchema.safeParse({ ...valid, hue: 'none' }).success).toBe(
      true,
    )
  })

  it('rejects a za-phrase with capitals', () => {
    expect(projectSchema.safeParse({ ...valid, za: 'Сметката' }).success).toBe(
      false,
    )
  })

  it('takes a few words to be found by, and no more', () => {
    const search = (words: unknown) =>
      projectSchema.safeParse({ ...valid, search: words }).success
    expect(search(undefined)).toBe(false)
    expect(search(['рецепти', 'coffee'])).toBe(true)
    expect(search([])).toBe(false)
    expect(search(['а'])).toBe(false)
    expect(search(Array.from({ length: 21 }, (_, i) => `дума ${i}`))).toBe(
      false,
    )
  })

  it('asks which file to take, for a download only', () => {
    const files = [{ system: 'Windows', name: 'app-windows.zip' }]
    const links = { download: 'https://example.com/latest' }
    const ok = (extra: object) =>
      projectSchema.safeParse({ ...valid, ...extra }).success
    expect(ok({ links, files })).toBe(true)
    expect(ok({ links })).toBe(false)
    expect(ok({ files })).toBe(false)
  })

  // История: what a client's page tells instead of "За какво е".
  describe('story', () => {
    const client = registry.find((p) => p.story)
    const story = client?.story
    const ok = (extra: object) =>
      projectSchema.safeParse({ ...client, ...extra }).success

    it('is there for every client', () => {
      for (const p of projects) {
        expect(Boolean(p.story), p.slug).toBe(p.owner === 'client')
      }
    })

    it('wants three to five things done and two to four abilities', () => {
      const [done] = story?.done ?? []
      const [can] = story?.can ?? []
      expect(ok({})).toBe(true)
      expect(ok({ story: { ...story, done: Array(2).fill(done) } })).toBe(false)
      expect(ok({ story: { ...story, done: Array(6).fill(done) } })).toBe(false)
      expect(ok({ story: { ...story, can: [can] } })).toBe(false)
      expect(ok({ story: { ...story, can: Array(5).fill(can) } })).toBe(false)
    })

    it('starts every ability with who can do it', () => {
      const can = ['Може да пише на майстора.', 'Може да види цената.']
      expect(ok({ story: { ...story, can } })).toBe(false)
    })

    // Nobody can do anything yet on a site that is not live.
    it('speaks of a site in the future until it is live', () => {
      for (const p of projects) {
        for (const ability of p.story?.can ?? []) {
          expect(/(^|\s)ще\s/.test(ability), `${p.slug}: ${ability}`).toBe(
            p.status === 'building',
          )
        }
      }
    })

    it('may leave out what is not mine', () => {
      expect(ok({ story: { ...story, notMine: undefined } })).toBe(true)
    })

    it('stands instead of body.about, on client work only', () => {
      const own = registry.find((p) => p.owner === 'own')
      expect(ok({ body: own?.body })).toBe(false)
      expect(ok({ story: undefined })).toBe(false)
      expect(ok({ story: undefined, body: own?.body })).toBe(true)
      expect(
        projectSchema.safeParse({ ...own, body: undefined, story }).success,
      ).toBe(false)
    })
  })
})

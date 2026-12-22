import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { hostedElsewhere } from '../next.config'
import sitemap from '@/app/sitemap'
import {
  changeVerb,
  dayBefore,
  effectiveDate,
  formatLegalDate,
  legalNotices,
  materialChanges,
  modifiedDate,
  privacyChanges,
  processingChanges,
  termsChanges,
} from '@/lib/legal'

const read = (path: string) =>
  readFileSync(
    fileURLToPath(new URL(`../src/${path}`, import.meta.url)),
    'utf8',
  )

describe('legal pages', () => {
  it('are in the sitemap', () => {
    const urls = sitemap().map((entry) => entry.url)
    expect(urls.some((u) => u.endsWith('/poveritelnost'))).toBe(true)
    expect(urls.some((u) => u.endsWith('/usloviya'))).toBe(true)
    expect(urls.some((u) => u.endsWith('/obrabotvane-na-danni'))).toBe(true)
  })

  it('keep the anchors other pages link to', () => {
    const privacy = read('app/poveritelnost/page.tsx')
    for (const id of ['koy-sam-az', 'danni-ot-google', 'proektite']) {
      expect(privacy).toMatch(new RegExp(`id(: |=)['"]${id}['"]`))
    }
  })

  it('give each project with a section the same anchor on both pages', () => {
    const privacy = read('app/poveritelnost/page.tsx')
    const terms = read('app/usloviya/page.tsx')
    for (const anchor of ['smetkata', 'klientite', 'kuhnyata', 'kafeto']) {
      const content = read(`content/legal/${anchor}.tsx`)
      expect(content.match(new RegExp(`id: '${anchor}'`, 'g'))).toHaveLength(2)
      expect(privacy).toContain(`${anchor}Privacy,`)
      expect(terms).toContain(`${anchor}Terms,`)
    }
  })

  // Every own project on its own subdomain is covered: a section when it
  // stores data, a word in "Проектите" when it does not.
  it('covers the projects without the Акаунт too', () => {
    const privacy = read('app/poveritelnost/page.tsx')
    expect(read('content/legal/imotite.tsx')).toContain("id: 'imotite'")
    expect(privacy).toContain('imotitePrivacy,')
    for (const name of hostedElsewhere) {
      const covered =
        privacy.includes(`${name}Privacy,`) ||
        privacy.includes(`${name}.onovaza.com`)
      expect(covered, `${name} on /poveritelnost`).toBe(true)
    }
  })

  it('formats the effective date in Bulgarian', () => {
    expect(formatLegalDate('2026-11-06')).toBe('6 ноември 2026 г.')
  })

  it('announces a change dated ahead, the processing terms included', () => {
    const ahead = {
      date: '2027-05-01',
      text: 'Нов подизпълнител.',
      material: true as const,
    }
    const changes = { privacy: [], terms: [], processing: [ahead] }
    const notice = { ...ahead, page: 'processing' }
    for (const iso of ['2027-04-01', '2027-05-01', '2027-05-30']) {
      expect(legalNotices(new Date(`${iso}T12:00:00Z`), changes)).toEqual([
        notice,
      ])
    }
    expect(legalNotices(new Date('2027-05-31T00:00:00Z'), changes)).toEqual([])
  })

  it('shows them on the pages the policy names', () => {
    for (const page of ['vhod', 'akaunt']) {
      expect(read(`app/(akaunt)/${page}/page.tsx`)).toContain(
        '<LegalNotices changes={materialChanges} />',
      )
    }
  })

  it('shows a material change for 30 days', () => {
    const changes = {
      privacy: [
        {
          date: '2027-03-01',
          text: 'Нов обработващ.',
          material: true as const,
        },
        { date: '2027-02-01', text: 'Поправена печатна грешка.' },
        { date: '2026-11-06', text: 'Публикувана.' },
      ],
      terms: [{ date: '2026-11-06', text: 'Публикувани.' }],
      processing: [{ date: '2026-11-25', text: 'Публикувани.' }],
    }
    const on = (iso: string) =>
      legalNotices(new Date(`${iso}T12:00:00Z`), changes).map((n) => n.date)
    expect(on('2027-03-01')).toEqual(['2027-03-01'])
    expect(on('2027-03-30')).toEqual(['2027-03-01'])
    expect(on('2027-03-31')).toEqual([])
    expect(legalNotices(new Date('2027-03-02T00:00:00Z'), changes)).toEqual([
      { ...changes.privacy[0], page: 'privacy' },
    ])
  })

  it('tells the text in force from a change dated ahead', () => {
    const changes = [
      {
        date: '2027-05-01',
        text: 'Нов подизпълнител.',
        announced: '2027-04-01',
      },
      { date: '2026-11-25', text: 'Публикувани.' },
    ]
    expect(effectiveDate(changes)).toBe('2026-11-25')
    expect(modifiedDate(changes)).toBe('2027-04-01')
    expect(effectiveDate(changes.slice(1))).toBe('2026-11-25')
    expect(modifiedDate(changes.slice(1))).toBe('2026-11-25')
    expect(dayBefore('2027-05-01')).toBe('2027-04-30')
  })

  it('announces the processing terms at least 30 days ahead', () => {
    for (const { date, announced, material } of processingChanges) {
      if (!announced) continue
      expect(material).toBe(true)
      expect(
        (Date.parse(date) - Date.parse(announced)) / (24 * 60 * 60 * 1000),
      ).toBeGreaterThanOrEqual(30)
    }
  })

  it('says a page is changed from the day it takes effect', () => {
    const on = (today: string) =>
      [false, true].map((many) => changeVerb('2026-12-16', today, many))
    expect(on('2026-12-15')).toEqual(['се променя', 'се променят'])
    for (const day of ['2026-12-16', '2026-12-22', '2027-01-14']) {
      expect(on(day)).toEqual(['е променена', 'са променени'])
    }
  })

  it('lists every page newest first', () => {
    for (const changes of [privacyChanges, termsChanges, processingChanges]) {
      const dates = changes.map((c) => c.date)
      expect(dates).toEqual(dates.toSorted().toReversed())
    }
  })

  it('shows each real material change from its release for 30 days', () => {
    const day = 24 * 60 * 60 * 1000
    for (const [page, changes] of Object.entries(materialChanges)) {
      for (const change of changes) {
        const from = Date.parse(change.announced ?? change.date)
        const shown = (time: number) =>
          legalNotices(new Date(time)).some(
            (n) => n.page === page && n.text === change.text,
          )
        expect(shown(from)).toBe(true)
        expect(shown(Date.parse(change.date) + 29 * day)).toBe(true)
        expect(shown(Date.parse(change.date) + 30 * day)).toBe(false)
      }
    }
  })
})

import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'
import { isRecentNews, NEWS_DAYS, recentNews, sofiaDate } from '@/lib/news'
import { projectSchema } from '@/lib/project-schema'
import { projects } from '@/lib/projects'

const day = (iso: string) => new Date(`${iso}T12:00:00Z`)

describe('recentNews', () => {
  const [a, b] = projects
  const list = [
    {
      ...a,
      news: [
        { date: '2027-03-01', text: 'Второ.' },
        { date: '2027-01-10', text: 'Първо.' },
      ],
    },
    { ...b, news: [{ date: '2027-03-01', text: 'Друго.' }] },
    { ...b, news: undefined },
  ]

  it('is one list, newest first, the same day in registry order', () => {
    expect(
      recentNews(list, day('2027-03-02')).map((n) => [
        n.project.slug,
        n.date,
        n.text,
      ]),
    ).toEqual([
      [a.slug, '2027-03-01', 'Второ.'],
      [b.slug, '2027-03-01', 'Друго.'],
      [a.slug, '2027-01-10', 'Първо.'],
    ])
  })

  it('drops a line on its 90th day and shows none before its date', () => {
    expect(NEWS_DAYS).toBe(90)
    expect(isRecentNews('2027-01-01', day('2027-03-31'))).toBe(true)
    expect(isRecentNews('2027-01-01', day('2027-04-01'))).toBe(false)
    expect(isRecentNews('2027-01-01', day('2027-01-01'))).toBe(true)
    expect(isRecentNews('2027-01-01', day('2026-12-31'))).toBe(false)
    expect(recentNews(list, day('2028-01-01'))).toEqual([])
  })

  it('counts days in Sofia', () => {
    expect(sofiaDate(new Date('2026-12-21T22:30:00Z'))).toBe('2026-12-22')
  })
})

describe('news in the project schema', () => {
  const parse = (news: unknown) =>
    projectSchema.safeParse({ ...registry[0], news }).success
  const text = 'Вече има тъмна тема.'

  it('is optional, and one dated sentence each', () => {
    expect(parse(undefined)).toBe(true)
    expect(parse([{ date: '2026-12-01', text }])).toBe(true)
    expect(parse([])).toBe(false)
    expect(parse([{ date: '1 декември', text }])).toBe(false)
    expect(parse([{ date: '2026-12-01', text: 'Без точка накрая' }])).toBe(
      false,
    )
    expect(parse([{ date: '2026-12-01', text: `${text} И още нещо.` }])).toBe(
      false,
    )
    expect(parse([{ date: '2026-12-01', text: 'Now with dark mode.' }])).toBe(
      false,
    )
  })

  it('is never in the future', () => {
    const tomorrow = sofiaDate(new Date(Date.now() + 26 * 60 * 60 * 1000))
    expect(parse([{ date: tomorrow, text }])).toBe(false)
    expect(parse([{ date: sofiaDate(new Date()), text }])).toBe(true)
  })

  it('is newest first', () => {
    const older = { date: '2026-11-01', text }
    const newer = { date: '2026-12-01', text }
    expect(parse([newer, older])).toBe(true)
    expect(parse([older, newer])).toBe(false)
  })
})

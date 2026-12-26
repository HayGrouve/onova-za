import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { revalidate } from '@/app/proekti/page'
import { WhatsNew } from '@/components/index/whats-new'
import type { NewsLine } from '@/lib/news'
import { projects } from '@/lib/projects'

const render = (news: NewsLine[]) =>
  renderToStaticMarkup(createElement(WhatsNew, { news }))

const lines = projects.slice(0, 6).map((project, n) => ({
  project,
  date: `2027-03-0${9 - n}`,
  text: `Новина ${n}.`,
}))

describe('Какво ново on the Индекс', () => {
  it('is not there when nothing is recent', () => {
    expect(render([])).toBe('')
  })

  it('shows the first four, each dated and with the way to its project', () => {
    const html = render(lines)
    expect(html.match(/<li/g)).toHaveLength(4)
    expect(html).not.toContain('Новина 4.')
    lines.slice(0, 4).forEach(({ project, date, text }, n) => {
      expect(html).toContain(`href="/proekti/${project.slug}"`)
      expect(html).toContain(`<time dateTime="${date}">${9 - n} март</time>`)
      expect(html).toContain(text)
    })
  })

  // Without it the page is built once per deploy and an old line stays.
  it('is looked at again every day', () => {
    expect(revalidate).toBe(24 * 60 * 60)
  })
})

import { describe, expect, it } from 'vitest'

import { paths } from '@/lib/paths'
import { projects } from '@/lib/projects'
import { absolute, projectGraph } from '@/lib/seo'

type Node = Record<string, unknown> & { '@type': string; '@id': string }

function nodes(slug: string) {
  const project = projects.find((p) => p.slug === slug)
  if (!project) throw new Error(`No project "${slug}"`)
  const graph = projectGraph(project)['@graph'] as unknown as Node[]
  const [page, subject, person] = graph
  return { graph, page, subject, person }
}

describe('projectGraph', () => {
  it.each([
    ['an app', 'onova-za-kafeto', 'WebApplication', 'bg'],
    ['a desktop app', 'dictum', 'SoftwareApplication', 'en'],
    ['a client site', 'a-el-key', 'CreativeWork', 'bg'],
    ['a client site', 'pops-and-love', 'CreativeWork', ['bg', 'en']],
    ['a system', 'onova-za-klientite', 'CreativeWork', 'bg'],
  ])('describes %s (%s) as %s in %j', (_, slug, type, language) => {
    const { subject } = nodes(slug)
    expect(subject['@type']).toBe(type)
    expect(subject.inLanguage).toEqual(language)
  })

  it('takes the language of every kind of project from uiLanguage', () => {
    for (const p of projects) {
      for (const [uiLanguage, language] of [
        ['bg', 'bg'],
        ['en', 'en'],
        ['both', ['bg', 'en']],
      ] as const) {
        const [, subject] = projectGraph({ ...p, uiLanguage })[
          '@graph'
        ] as unknown as Node[]
        expect(subject.inLanguage, p.slug).toEqual(language)
      }
    }
  })

  it('links the page to its project and the project to its maker', () => {
    for (const p of projects) {
      const { graph, page, subject, person } = nodes(p.slug)
      const url = absolute(paths.project(p.slug))
      expect(graph, p.slug).toHaveLength(3)
      expect(page).toMatchObject({
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        mainEntity: { '@id': `${url}#subject` },
      })
      expect(subject['@id']).toBe(`${url}#subject`)
      expect(subject.creator).toEqual({ '@id': person['@id'] })
      expect(person['@type']).toBe('Person')
    }
  })

  // The page about a project is in Bulgarian, whatever the project speaks.
  it('keeps the page itself in Bulgarian', () => {
    for (const p of projects) {
      expect(nodes(p.slug).page.inLanguage, p.slug).toBe('bg')
    }
  })
})

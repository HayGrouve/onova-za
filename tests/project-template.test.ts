import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'
import { projectSchema } from '@/lib/project-schema'
import { SILHOUETTE_NAMES } from '@/lib/silhouettes'

import icon from './stubs/icon'
import { huesIn, pickHue } from '../scripts/pick-hue.mjs'
import { projectTemplate, register } from '../scripts/project-template.mjs'

// What pnpm new:project writes (scripts/new-project.mjs).
const scaffold = (sources: string[] = []) =>
  projectTemplate({
    slug: 'novo-neshto',
    za: 'новото нещо',
    today: '2027-03-09',
    sources,
  })

// The lines a build reads: no comments.
const code = (source: string) =>
  source
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('//'))
    .join('\n')

describe('pnpm new:project', () => {
  it('fills in the slug, the за-фраза and the date', () => {
    const { source } = scaffold()
    expect(source).toContain("slug: 'novo-neshto',")
    expect(source).toContain("za: 'новото нещо',")
    expect(source).toContain("updatedAt: '2027-03-09',")
    expect(source).toContain('years: { from: 2027 },')
  })

  it('asks for the English line', () => {
    expect(scaffold().source).toMatch(/^ {2}en: \{$/m)
  })

  it('starts on the box, a Контур that exists', () => {
    const name = /^ {2}silhouette: '(.+)',/m.exec(scaffold().source)?.[1]
    expect(name).toBe('box')
    expect(SILHOUETTE_NAMES).toContain(name)
  })

  it('starts with the cover import and block commented out', () => {
    const { source } = scaffold()
    // Until cover.webp is there, an import of it would break the build.
    expect(source).toMatch(/^\/\/ import cover from '\.\/cover\.webp'$/m)
    expect(source).toMatch(/^ {2}\/\/ cover: \{$/m)
    expect(source).toMatch(/^ {2}\/\/ {3}src: cover,$/m)
    expect(code(source)).not.toMatch(/\bcover\b/)
  })

  it('starts with the icon commented out, and asks for it', () => {
    const { source } = scaffold()
    expect(source).toMatch(/^\/\/ import icon from '\.\/icon\.png'$/m)
    expect(source).toMatch(/^ {2}\/\/ icon,$/m)
    expect(code(source)).not.toMatch(/\bicon\b/)
  })

  it('offers a story for client work, commented out', () => {
    const { source } = scaffold()
    for (const field of ['story', 'task', 'done', 'notMine', 'can']) {
      expect(source).toMatch(new RegExp(`^ {2}// +${field}: `, 'm'))
    }
    expect(code(source)).not.toMatch(/\bstory\b/)
    expect(code(source)).toMatch(/\babout: /)
  })

  // What the build says about a file nobody has touched yet: the same things
  // the comments and the "Next" message ask for, and nothing else.
  it('is refused until the words, the English line and the shape are done', () => {
    const object = /defineProject\((\{[\s\S]*\})\)/.exec(
      code(scaffold().source),
    )
    const fresh = new Function(`return ${object?.[1]}`)()
    const refused = (project: object) =>
      projectSchema
        .safeParse(project)
        .error?.issues.map((issue) => issue.path.join('.'))
    expect(refused(fresh)).toEqual(['icon', '', 'silhouette', 'body.about'])

    const done = {
      ...fresh,
      name: 'Новото нещо',
      pitch: 'Помни новото нещо вместо теб.',
      description:
        'Пробно описание за търсачките, достатъчно дълго, за да мине през проверката на схемата.',
      en: { za: 'the new thing', line: 'It remembers the new thing for you.' },
      silhouette: 'cup',
      icon,
      search: ['новото', 'something new'],
      body: { about: 'дума '.repeat(25) },
    }
    expect(refused(done)).toBeUndefined()
    expect(refused({ ...done, en: { ...done.en, za: 'todo' } })).toEqual([''])
    // The word, not the letters.
    expect(
      refused({ ...done, en: { ...done.en, za: 'todos' } }),
    ).toBeUndefined()
  })

  it('takes the hue from pickHue', () => {
    const taken = ['  hue: 0,\n', '  hue: 100,\n']
    expect(scaffold(taken).hue).toBe(pickHue([0, 100]))
    expect(scaffold().hue).toBe(pickHue([]))
  })

  it('picks a hue away from every project there is', () => {
    const dir = fileURLToPath(
      new URL('../src/content/projects', import.meta.url),
    )
    const sources = readdirSync(dir).map((name) =>
      readFileSync(`${dir}/${name}/index.ts`, 'utf8'),
    )
    const { hue, source } = scaffold(sources)
    expect(hue).toBe(
      pickHue(registry.map((p) => p.hue).filter((h) => h !== 'none')),
    )
    // The next run reads it back, so the next project stands apart too.
    expect(huesIn([source])).toEqual([hue])
  })

  it('stands first in the registry, on top of the own work', () => {
    const file = readFileSync(
      new URL('../src/content/registry.ts', import.meta.url),
      'utf8',
    )
    const slugsOf = (text: string) => {
      const from = new Map(
        [...text.matchAll(/import (\w+) from '\.\/projects\/(.+)'/g)].map(
          ([, ident, slug]) => [ident, slug],
        ),
      )
      const list = /registry = \[([^\]]*)\]/.exec(text)?.[1] ?? ''
      return [...list.matchAll(/\w+/g)].map(([ident]) => from.get(ident))
    }
    const before = slugsOf(file)
    expect(before).toEqual(registry.map((p) => p.slug))
    expect(slugsOf(register(file, 'novo-neshto'))).toEqual([
      'novo-neshto',
      ...before,
    ])
    expect(() => register('nothing here', 'novo-neshto')).toThrow()
  })

  it('writes no em or en dashes', () => {
    expect(scaffold().source).not.toMatch(/[–—]/)
  })
})

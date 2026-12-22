import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'
import { PROJECT_ICONS, type ProjectIcon } from '@/lib/project-icons'
import { SILHOUETTE_NAMES } from '@/lib/silhouettes'

import { huesIn, pickHue } from '../scripts/pick-hue.mjs'
import { projectTemplate } from '../scripts/project-template.mjs'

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

  it('offers a story for client work, commented out', () => {
    const { source } = scaffold()
    for (const field of ['story', 'task', 'done', 'notMine', 'can']) {
      expect(source).toMatch(new RegExp(`^ {2}// +${field}: `, 'm'))
    }
    expect(code(source)).not.toMatch(/\bstory\b/)
    expect(code(source)).toMatch(/\babout: /)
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
    expect(hue).toBe(pickHue(registry.map((p) => p.hue)))
    // The next run reads it back, so the next project stands apart too.
    expect(huesIn([source])).toEqual([hue])
  })

  it('writes no em or en dashes', () => {
    expect(scaffold().source).not.toMatch(/[–—]/)
  })

  it('picks a valid icon from PROJECT_ICONS', () => {
    const match = scaffold().source.match(/icon:\s*'([^']+)'/)
    expect(match).not.toBeNull()
    expect(PROJECT_ICONS).toContain(match?.[1] as ProjectIcon)
  })
})

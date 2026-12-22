import { readFileSync } from 'node:fs'

// The pages the specs visit, read from src/content/registry.ts so a new
// project is checked the day it is added. Playwright cannot import the
// registry itself (its projects import images), so this reads the file:
// each `import x from './projects/<folder>'`, in the array's order.
// tests/content.test.ts holds every folder name to its project's slug.
function registrySlugs(): string[] {
  const source = readFileSync('src/content/registry.ts', 'utf8')
  const folders = new Map(
    [...source.matchAll(/^import (\w+) from '\.\/projects\/([\w-]+)'$/gm)].map(
      ([, ident, folder]) => [ident, folder],
    ),
  )
  const list = source.match(/export const registry = \[([^\]]*)\]/)?.[1]
  const slugs = (list ?? '')
    .split(',')
    .map((ident) => ident.trim())
    .filter(Boolean)
    .map((ident) => folders.get(ident))
  if (slugs.length === 0 || slugs.some((s) => !s)) {
    throw new Error('e2e/pages.ts could not read src/content/registry.ts')
  }
  return slugs as string[]
}

export const projectSlugs = registrySlugs()

export const projectPages = projectSlugs.map((slug) => `/proekti/${slug}`)

// The language of a page: Bulgarian, but for the one in English.
export const langOf = (path: string) => (path === '/en' ? 'en' : 'bg')

// Every public page: no Clerk, indexed, in the sitemap.
export const publicPages = [
  '/',
  '/proekti',
  ...projectPages,
  '/za-men',
  '/en',
  '/poveritelnost',
  '/usloviya',
  '/obrabotvane-na-danni',
]

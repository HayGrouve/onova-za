// Scaffold a new project: pnpm new:project <slug> "<за-фраза>"
// Creates src/content/projects/<slug>/index.ts and registers it.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'

import { projectTemplate } from './project-template.mjs'

const [slug, za = 'нещото'] = process.argv.slice(2)

if (!slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: pnpm new:project <slug> "<за-фраза>"')
  console.error('Slug: Latin, lowercase, hyphens (official transliteration).')
  process.exit(1)
}

const dir = `src/content/projects/${slug}`
if (existsSync(dir)) {
  console.error(`${dir} already exists`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)
const ident = slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())

// Every project's index.ts, for the hue.
const projectsDir = 'src/content/projects'
const sources = readdirSync(projectsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => `${projectsDir}/${d.name}/index.ts`)
  .filter((file) => existsSync(file))
  .map((file) => readFileSync(file, 'utf8'))

const { hue, source } = projectTemplate({ slug, za, today, sources })

mkdirSync(dir, { recursive: true })
writeFileSync(`${dir}/index.ts`, source)

const registryPath = 'src/content/registry.ts'
const registry = readFileSync(registryPath, 'utf8')
  .replace(
    /(\nexport const registry = \[)/,
    `import ${ident} from './projects/${slug}'\n$1`,
  )
  .replace(/\n\]\n?$/, `\n  ${ident},\n]\n`)
writeFileSync(registryPath, registry)

console.log(`Created ${dir}/index.ts and registered it, with hue ${hue}.`)
console.log(`Next, in that file:
1. Replace every TODO, and the todo in en.za, the English line.
2. Draw its shape in src/lib/silhouettes.ts and name it in silhouette.
3. For a client: client, en.client and a story instead of body.
4. Add cover.webp and uncomment the cover, if it has a screen worth showing.
Then run pnpm build. It names every field that is not ready yet.`)

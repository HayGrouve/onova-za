// Scaffold a new project: pnpm new:project <slug> "<за-фраза>"
// Creates src/content/projects/<slug>/index.ts and registers it.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'

import { projectTemplate, register } from './project-template.mjs'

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
writeFileSync(registryPath, register(readFileSync(registryPath, 'utf8'), slug))

console.log(`Created ${dir}/index.ts and registered it, with hue ${hue}.`)
console.log(`Next (README.md, "Add a project", has the details):
1. Replace every TODO in it, and the todo in en.za: the words, search too.
2. Set type, status, topics, years and links to what is true, and a shorter
   seo.title when "name: pitch" is over 51 characters.
3. Draw its shape in src/lib/silhouettes.ts and name it in silhouette.
4. Save its own icon as icon.png, 192x192, and uncomment its two lines.
5. Take cover.webp with pnpm capture and uncomment the cover, or delete it.
6. For a client: owner, client, en.client, a story instead of body, and its
   line in src/content/registry.ts moved down to the client work.
7. On <name>.onovaza.com: the name in next.config.ts and on /poveritelnost.
8. Run pnpm build, which names every field that is not ready, and
   pnpm ci:preflight. Look at it in a browser.`)

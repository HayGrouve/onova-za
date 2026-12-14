// Scaffold a new project: pnpm new:project <slug> "<за-фраза>"
// Creates src/content/projects/<slug>/index.ts and registers it.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'

import { huesIn, pickHue } from './pick-hue.mjs'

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
const year = today.slice(0, 4)
const ident = slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())

// The hue farthest from every project's, so the new one stands apart on the
// home page.
const projectsDir = 'src/content/projects'
const hue = pickHue(
  huesIn(
    readdirSync(projectsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => `${projectsDir}/${d.name}/index.ts`)
      .filter((file) => existsSync(file))
      .map((file) => readFileSync(file, 'utf8')),
  ),
)

mkdirSync(dir, { recursive: true })
writeFileSync(
  `${dir}/index.ts`,
  `import { defineProject } from '@/lib/project-schema'

// A cover: put a screenshot next to this file as cover.webp (1440x900 for
// a browser shot, 780x1688 for a phone shot, with frame: 'phone'), then
// uncomment this import and the cover block below. Until the file is there
// the import would break the build, so both stay commented.
// import cover from './cover.webp'

export default defineProject({
  slug: '${slug}',
  name: 'TODO: Име',
  za: '${za}',
  pitch: 'TODO: какво прави, в едно изречение.',
  description:
    'TODO: едно или две изречения за търсачките и за споделяне: какво е, за кого е и защо е полезно.',
  owner: 'own',
  type: 'app',
  status: 'building',
  topics: ['kod'],
  years: { from: ${year} },
  updatedAt: '${today}',
  links: {},
  hue: ${hue},
  // cover: {
  //   src: cover,
  //   frame: 'browser',
  //   alt: 'TODO: какво се вижда на снимката и защо е важно.',
  // },
  body: {
    about: 'TODO: какво е и какъв проблем решава. Между 20 и 70 думи, с твоите думи.',
  },
})
`,
)

const registryPath = 'src/content/registry.ts'
const registry = readFileSync(registryPath, 'utf8')
  .replace(
    /(\nexport const registry = \[)/,
    `import ${ident} from './projects/${slug}'\n$1`,
  )
  .replace(/\n\]\n?$/, `\n  ${ident},\n]\n`)
writeFileSync(registryPath, registry)

console.log(`Created ${dir}/index.ts and registered it, with hue ${hue}.`)
console.log(
  'Next: fill in the fields, add cover.webp and uncomment the cover, then run pnpm build.',
)
console.log(
  'The build fails with a readable message until every field is valid.',
)

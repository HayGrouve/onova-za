// What pnpm new:project writes: a new project's index.ts. Kept apart from
// scripts/new-project.mjs, which touches the disk, so a test can run it.
import { huesIn, pickHue } from './pick-hue.mjs'

/**
 * @param {object} options
 * @param {string} options.slug
 * @param {string} options.za
 * @param {string} options.today YYYY-MM-DD
 * @param {readonly string[]} options.sources every project's index.ts
 * @returns {{ hue: number, source: string }}
 */
export function projectTemplate({ slug, za, today, sources }) {
  // Until it takes the colour of its icon: the hue farthest from every other
  // project's.
  const hue = pickHue(huesIn(sources))
  const year = today.slice(0, 4)
  const source = `import { defineProject } from '@/lib/project-schema'

// A cover: put a screenshot next to this file as cover.webp (1440x900 for
// a browser shot, 780x1688 for a phone shot, with frame: 'phone'), then
// uncomment this import and the cover block below. Until the file is there
// the import would break the build, so both stay commented.
// import cover from './cover.webp'

// Its icon goes next to this file as icon.png, 192x192. The same: uncomment
// this import and \`icon\` below once it is there.
// import icon from './icon.png'

export default defineProject({
  slug: '${slug}',
  name: 'TODO: Име',
  za: '${za}',
  pitch: 'TODO: какво прави, в едно изречение.',
  description:
    'TODO: едно или две изречения за търсачките и за споделяне: какво е, за кого е и защо е полезно.',
  // For the English page, /en: "the thing for ___" in lowercase, and one plain
  // sentence. Work for a client also has client: its name in Latin letters.
  en: {
    za: 'todo',
    line: 'TODO: what it does, in one plain English sentence.',
  },
  owner: 'own',
  type: 'app',
  status: 'building',
  topics: ['kod'],
  years: { from: ${year} },
  updatedAt: '${today}',
  links: {},
  // The main colour of its icon as an OKLCH hue, or 'none' for a grey one.
  hue: ${hue},
  // TODO: its painted shape on the Табло. Draw one in src/lib/silhouettes.ts
  // and name it here. The box only holds the place: the build refuses it.
  silhouette: 'box',
  // Its own icon, the one in its browser tab, for the app drawer.
  // icon,
  // Words people would type in the app drawer to find it, in Bulgarian and in
  // English. Only what it really does.
  search: ['TODO: дума', 'TODO: word'],
  // cover: {
  //   src: cover,
  //   frame: 'browser',
  //   alt: 'TODO: какво се вижда на снимката и защо е важно.',
  // },
  body: {
    about: 'TODO: какво е и какъв проблем решава. Между 20 и 70 думи, с твоите думи.',
  },
  // Work for a client tells a story instead of body, and only what its site
  // or repo shows. Set owner: 'client', client: { name } and en.client, delete
  // body and uncomment this. Until the site is live, "can" says "ще".
  // story: {
  //   task: 'TODO: какво трябваше да се направи и за кого.',
  //   done: [
  //     { title: 'TODO: нещо направено', text: 'TODO: какво върши.' },
  //     { title: 'TODO: второ', text: 'TODO: какво върши.' },
  //     { title: 'TODO: трето', text: 'TODO: какво върши.' },
  //   ],
  //   notMine: 'TODO: лого, снимки, текстове. Махни го, ако няма такова.',
  //   can: [
  //     '**TODO: кой** какво може сега.',
  //     '**TODO: кой** още какво може.',
  //   ],
  // },
})
`
  return { hue, source }
}

/**
 * The registry with the new project in it. The scaffold makes an own project
 * (owner: 'own'), and the newest own work stands on top, so it goes first.
 * @param {string} registry src/content/registry.ts
 * @param {string} slug
 */
export function register(registry, slug) {
  const ident = slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
  const list = /\nexport const registry = \[\n/
  if (!list.test(registry))
    throw new Error('No list in src/content/registry.ts')
  return registry.replace(
    list,
    (start) =>
      `import ${ident} from './projects/${slug}'\n${start}  ${ident},\n`,
  )
}

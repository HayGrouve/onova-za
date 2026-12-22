// Resizes every project's screenshots before Next starts, so the site serves
// plain static files and never asks for `/_next/image`: Vercel's optimiser
// has a monthly quota, and past it every new picture is a 402.
//
// next.config.ts calls this for `next dev`, `next build` and `next typegen`,
// so nobody runs it by hand. It writes two things, neither of them committed:
// the resized files in public/screenshots, named by their content, and
// src/generated/screenshots.ts, which says what there is for each screenshot.
// The page side is components/screenshot.tsx.
//
// A file is made once. What is already there is kept, and a copy waits in
// .next/cache, which Vercel carries from one build to the next.
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  globSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { availableParallelism } from 'node:os'
import { dirname, join } from 'node:path'

const SOURCES = 'src/content/projects'
const OUT = 'public/screenshots'
const INDEX = 'src/generated/screenshots.ts'
const CACHE = '.next/cache/screenshots'

// Between the narrowest screen on the smallest phone and a cover on a wide
// or sharp screen: the steps are close enough that nobody downloads much more
// than is shown. The screenshot's own width is the last one.
const WIDTHS = [168, 256, 320, 384, 480, 640, 828, 1080]

// AVIF is a quarter smaller than WebP here. At 50 the words in a screenshot
// stay sharp; more effort saves 6% and takes ten times as long.
const AVIF = { quality: 50, effort: 3 }

/** The widths to make from a screenshot this wide: never a larger one. */
export function widthsFor(/** @type {number} */ width) {
  return [...WIDTHS.filter((w) => w < width), width]
}

const posix = (/** @type {string} */ path) => path.replaceAll('\\', '/')

// Two processes may make the same file at once (`next dev` beside a type
// check), so it appears whole or not at all.
function put(
  /** @type {string} */ file,
  /** @type {(temporary: string) => void} */ write,
) {
  const temporary = `${file}.${process.pid}`
  write(temporary)
  renameSync(temporary, file)
}

function prune(
  /** @type {string} */ dir,
  /** @type {ReadonlySet<string>} */ keep,
) {
  for (const name of readdirSync(dir)) {
    if (/\.avif$/.test(name) && !keep.has(name)) rmSync(join(dir, name))
  }
}

export async function makeScreenshots(root = process.cwd()) {
  const started = performance.now()
  const out = join(root, OUT)
  const cache = join(root, CACHE)
  mkdirSync(out, { recursive: true })
  mkdirSync(cache, { recursive: true })

  // Only here: `next start` never needs it.
  const { default: sharp } = await import('sharp')
  const sources = globSync('*/*.webp', { cwd: join(root, SOURCES) })
    .map(posix)
    .sort()
  const shots = await Promise.all(
    sources.map(async (source) => {
      const data = readFileSync(join(root, SOURCES, source))
      const { width = 0 } = await sharp(data).metadata()
      // The name says what went in, so a new screenshot or setting is a new
      // file and an old one is never mistaken for it.
      const hash = createHash('sha256')
        .update(data)
        .update(JSON.stringify(AVIF))
        .digest('hex')
        .slice(0, 12)
      const stem = `${source.replace('/', '.').replace(/\.webp$/, '')}.${hash}`
      const files = widthsFor(width).map((w) => ({
        width: w,
        name: `${stem}.${w}.avif`,
      }))
      return { source, data, files }
    }),
  )

  const missing = shots
    .flatMap(({ data, files }) => files.map((file) => ({ data, ...file })))
    .filter(({ name }) => !existsSync(join(out, name)))
  let made = 0
  const next = async () => {
    for (let job = missing.pop(); job; job = missing.pop()) {
      const { data, width, name } = job
      const cached = join(cache, name)
      if (!existsSync(cached)) {
        const avif = await sharp(data).resize(width).avif(AVIF).toBuffer()
        put(cached, (file) => writeFileSync(file, avif))
        made++
      }
      put(join(out, name), (file) => copyFileSync(cached, file))
    }
  }
  await Promise.all(Array.from({ length: availableParallelism() }, next))

  const index = `// Written by scripts/screenshots.mjs. Not committed.
${shots
  .map(({ source }, i) => `import s${i} from '@/content/projects/${source}'`)
  .join('\n')}

// By the address of the screenshot itself, narrowest first.
export const resized: Record<
  string,
  readonly { src: string; width: number }[]
> = {
${shots
  .map(
    ({ files }, i) =>
      `  [s${i}.src]: [\n` +
      files
        .map(
          ({ name, width }) =>
            `    { src: '/screenshots/${name}', width: ${width} },\n`,
        )
        .join('') +
      '  ],',
  )
  .join('\n')}
}
`
  const indexFile = join(root, INDEX)
  mkdirSync(dirname(indexFile), { recursive: true })
  // Left alone when nothing changed, so `next dev` does not start over.
  if (!existsSync(indexFile) || readFileSync(indexFile, 'utf8') !== index) {
    put(indexFile, (file) => writeFileSync(file, index))
  }

  const names = new Set(shots.flatMap((s) => s.files.map((f) => f.name)))
  prune(out, names)
  prune(cache, names)
  if (made > 0) {
    const seconds = ((performance.now() - started) / 1000).toFixed(1)
    console.log(
      `Resized ${sources.length} screenshots: ${made} files, ${seconds}s`,
    )
  }
}

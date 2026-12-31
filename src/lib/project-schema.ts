import type { StaticImageData } from 'next/image'
import { z } from 'zod'

import { OWNERS, STATUSES, TOPICS, TYPES } from '@/content/taxonomy'

import { sofiaDate } from './news'
import { SILHOUETTE_NAMES } from './silhouettes'

const keys = <T extends object>(o: T) =>
  Object.keys(o) as [Extract<keyof T, string>, ...Extract<keyof T, string>[]]

const slug = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Latin lowercase words joined by hyphens')

// One DNS label under onovaza.com, like `smetkata` in smetkata.onovaza.com.
const subdomain = z
  .string()
  .max(63)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'One lowercase DNS label, like smetkata')

const httpsUrl = z.url({ protocol: /^https$/ })

const isoDate = z.iso.date()

const image = z.custom<StaticImageData>(
  (v) =>
    typeof v === 'object' &&
    v !== null &&
    'src' in v &&
    'width' in v &&
    'height' in v,
  'Must be a static image import',
)

// How big a project's icon is, in pixels: the largest tile on the sharpest
// phone, and what an installed hub asks of a shortcut (app/manifest.ts).
const ICON_PX = 192

const icon = z.custom<StaticImageData>(
  (v) => {
    const { data } = image.safeParse(v)
    return data?.width === ICON_PX && data.height === ICON_PX
  },
  // Not the end of it: the build still names every other field that is wrong.
  {
    message: `Must be a static image import, ${ICON_PX}x${ICON_PX}`,
    abort: false,
  },
)

// The same page of the site on a phone, for a desktop window that could not
// be read on one. Below 40rem it stands in the window's place.
const onPhone = z.object({
  src: image,
  alt: z.string().trim().min(12).max(160),
  caption: z.string().max(140),
})

const shot = z.object({
  src: image,
  // Screenshots always carry information, so alt text is never empty.
  alt: z.string().trim().min(12).max(160),
  // How the image is framed on the page: a phone, a browser window or bare.
  frame: z.enum(['phone', 'browser', 'bare']),
  caption: z.string().max(140).optional(),
  onPhone: onPhone.optional(),
})

// The cover has no caption anywhere, so its phone shot takes none.
const cover = shot.extend({
  onPhone: onPhone.omit({ caption: true }).optional(),
})

const screen = shot.extend({
  // On a phone this one hangs on the Табло in place of the cover, or its
  // `onPhone` does. One per project. Without it the cover's own `onPhone`.
  hangsOnPhone: z.literal(true).optional(),
})

// One dated sentence about a real change (Новина in GLOSSARY.md). Nothing is
// announced before it is out.
const news = z.object({
  date: isoDate.refine((d) => d <= sofiaDate(new Date()), 'Not out yet'),
  text: z
    .string()
    .trim()
    .min(12)
    .max(120)
    .regex(/^[\p{Lu}\p{N}„].*[.!?]$/u, 'One sentence, with its full stop')
    .refine((s) => !/[.!?]\s/.test(s), 'One sentence only')
    .refine((s) => /\p{Script=Cyrillic}/u.test(s), 'In Bulgarian'),
})

const english = z
  .string()
  .trim()
  .min(2)
  .refine((s) => !/\p{Script=Cyrillic}/u.test(s), 'In English')

// One line of copy that may contain **bold**, `code` and [links](https://...).
const inline = z.string().trim().min(1)

// История (GLOSSARY.md): what a client's page tells instead of "За какво е".
// Only what a source shows: the client's site or its repo. No results, no
// quotes, nothing about how the client felt.
const story = z.object({
  // Задачата: what was to be made, and for whom. One to three sentences.
  task: inline.min(40).max(260),
  // Какво направих: concrete things, each with a few words for a title.
  done: z
    .array(
      z.object({
        title: z.string().trim().min(3).max(44),
        text: inline.min(20).max(170),
      }),
    )
    .min(3)
    .max(5),
  // Какво не е мое: a logo, photos, texts. Left out when nobody said so.
  notMine: inline.max(140).optional(),
  // Какво може сега, or Какво ще може while the site is not live yet, and
  // then in the future tense: abilities anyone can check, never results. Each
  // starts with who can do it, in **bold**.
  can: z
    .array(
      inline.regex(/^\*\*[^*]+\*\*/, 'Start with who, in **bold**').max(150),
    )
    .min(2)
    .max(4),
})

export const projectSchema = z
  .object({
    slug,
    // Product name as people know it ("Dictum", "Онова за сметката").
    name: z.string().min(2).max(40),
    // Completes the sentence "онова за ___". Short and lowercase.
    za: z
      .string()
      .min(2)
      .max(28)
      .refine((s) => s === s.toLocaleLowerCase('bg'), 'Lowercase only'),
    // What it does, in one plain sentence. Shown on cards.
    pitch: z.string().min(10).max(80),
    // Meta description and structured-data description.
    description: z.string().min(70).max(165),
    // The same project on the English page (/en).
    en: z.object({
      // Completes "the thing for ___", as `za` does in Bulgarian.
      za: english.max(28).refine((s) => s === s.toLowerCase(), 'Lowercase'),
      // What it does, in one plain sentence.
      line: english
        .min(20)
        .max(110)
        .regex(/[.!?]$/, 'With its full stop'),
      // The client's name in Latin letters, for client work only.
      client: english.max(48).optional(),
      // What the cover shows, where the page has it (client work).
      alt: english.min(12).max(160).optional(),
    }),
    owner: z.enum(keys(OWNERS)),
    client: z.object({ name: z.string() }).optional(),
    type: z.enum(keys(TYPES)),
    status: z.enum(keys(STATUSES)),
    topics: z
      .array(z.enum(keys(TOPICS)))
      .min(1)
      .max(3),
    years: z.object({
      from: z.number().int().min(2018).max(2100),
      to: z.number().int().min(2018).max(2100).optional(),
    }),
    updatedAt: isoDate,
    // Newest first. Shown for 90 days (lib/news).
    news: z
      .array(news)
      .min(1)
      .refine(
        (list) => list.every((n, i) => i === 0 || n.date <= list[i - 1].date),
        'Newest first',
      )
      .optional(),
    // Interface language of the product itself, when it is not only Bulgarian.
    // `both` has a switch between Bulgarian and English.
    uiLanguage: z.enum(['bg', 'en', 'both']).default('bg'),
    links: z
      .object({
        live: httpsUrl.optional(),
        github: httpsUrl.optional(),
        download: httpsUrl.optional(),
      })
      .default({}),
    // What to take from links.download, one file per system: `system` goes on
    // from "За", like "Windows" in "За Windows вземи dictum-windows-x64.zip".
    files: z
      .array(
        z.object({
          system: z.string().min(2),
          name: z.string().min(3),
          // What will stop you the first time you open it, and the way past it.
          note: z.string().min(10).max(100).optional(),
        }),
      )
      .min(1)
      .optional(),
    // Set once the project uses the Акаунт and lives at
    // `<subdomain>.onovaza.com` (ADR 0001). Each project's cutover sets its own.
    akaunt: z
      .object({
        subdomain,
        // The page in the project where you download your data. /akaunt links
        // it before Изтрий Акаунта; a project without one gets the mail
        // address there.
        download: z.string().startsWith('/').optional(),
        // What that download leaves out and Изтрий Акаунта takes for good,
        // so people save it on their own first.
        notInDownload: z.string().optional(),
        // What Изтрий Акаунта takes with it here that people would not
        // expect, as one sentence.
        deletes: z.string().optional(),
        // It keeps something in the browser that goes after Изход, but only
        // once the project itself is opened: it is on another address, which
        // the hub cannot reach. /akaunt says so beside Изход.
        keepsCopy: z.literal(true).optional(),
        // What no Изход removes from the browser and how to remove it, as
        // sentences for the same place.
        staysInBrowser: z.string().optional(),
      })
      .optional(),
    // Цвят: the main colour of its icon, as an OKLCH hue in degrees, or 'none'
    // when the icon is black, white or grey. Lightness and chroma come from
    // the theme so contrast holds for every hue. Keep hues 270 to 320 out.
    hue: z.union([
      z.literal('none'),
      z
        .number()
        .min(0)
        .max(360)
        .refine((h) => h < 270 || h > 320, 'Hue 270 to 320 is off limits'),
    ]),
    // Контурът: the shape painted on the Табло that this project hangs on
    // (src/lib/silhouettes.ts).
    silhouette: z.enum(SILHOUETTE_NAMES),
    // Иконата: the project's own, the one in its browser tab or on the home
    // screen, for the app drawer and the shortcuts of the installed hub. The
    // colour runs to every edge; whatever shows it rounds the corners.
    icon,
    // Words that find it in the app drawer, Bulgarian and English: what people
    // would type for the thing. Only what it really does; the name, the
    // за-фраза and en.za find it anyway. A longer form finds the shorter one
    // (дивани for диван), Latin letters find Cyrillic (lib/drawer-search).
    search: z.array(z.string().trim().min(3).max(24)).min(1).max(20),
    // Left out when the project has nothing worth a screenshot, like an app
    // that runs from a hotkey. Its label and page header are then text only.
    cover: cover.optional(),
    screens: z
      .array(screen)
      .max(4)
      .refine(
        (list) => list.filter((s) => s.hangsOnPhone).length < 2,
        'Only one screen hangs on a phone',
      )
      .refine(
        (list) =>
          list.every(
            (s) => !s.hangsOnPhone || s.frame === 'phone' || s.onPhone,
          ),
        'What hangs on a phone is a phone capture',
      )
      .default([]),
    // Set when the screenshots show demo/sample data, so the Screens section
    // displays one calm note instead of repeating it on individual captions.
    sampleScreens: z.literal(true).optional(),
    // "За какво ти е": what it is and the problem it solves. 20 to 70 words.
    // Every project has it, unless a story takes its place.
    body: z.object({ about: inline }).optional(),
    story: story.optional(),
    related: z.array(slug).max(3).optional(),
    seo: z
      .object({
        // Search result title before " | онова за". About 50 characters keeps
        // the whole title visible in Google.
        title: z.string().max(52).optional(),
        noindex: z.boolean().optional(),
      })
      .optional(),
  })
  .superRefine((p, ctx) => {
    // `pnpm new:project` marks every placeholder with TODO, or todo where only
    // lowercase is allowed.
    if (/\btodo\b/i.test(JSON.stringify(p))) {
      ctx.addIssue({
        code: 'custom',
        path: [],
        message: 'Replace every TODO placeholder before publishing',
      })
    }
    if (p.silhouette === 'box') {
      ctx.addIssue({
        code: 'custom',
        path: ['silhouette'],
        message:
          'Draw it a shape of its own in src/lib/silhouettes.ts; the box is only where a new project starts',
      })
    }
    if (Boolean(p.files) !== Boolean(p.links.download)) {
      ctx.addIssue({
        code: 'custom',
        path: ['files'],
        message: 'Say which file to take, for a download and only then',
      })
    }
    if ((p.owner === 'client') !== Boolean(p.client)) {
      ctx.addIssue({
        code: 'custom',
        path: ['client'],
        message: 'The client name is required for client work, and only then',
      })
    }
    if ((p.owner === 'client') !== Boolean(p.en.client)) {
      ctx.addIssue({
        code: 'custom',
        path: ['en', 'client'],
        message: 'The client name is required for client work, and only then',
      })
    }
    if (p.akaunt && p.owner !== 'own') {
      ctx.addIssue({
        code: 'custom',
        path: ['akaunt'],
        message: 'Only own projects use the Акаунт',
      })
    }
    if (p.years.to && p.years.to < p.years.from) {
      ctx.addIssue({
        code: 'custom',
        path: ['years'],
        message: 'Ends before it starts',
      })
    }
    if (p.story && p.owner !== 'client') {
      ctx.addIssue({
        code: 'custom',
        path: ['story'],
        message: 'Only client work has a story',
      })
    }
    if (Boolean(p.story) === Boolean(p.body)) {
      ctx.addIssue({
        code: 'custom',
        path: ['body'],
        message: 'Give it either body.about or a story, not both',
      })
    }
    const words = p.body?.about.split(/\s+/).length ?? 0
    if (p.body && (words < 20 || words > 70)) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'about'],
        message: `Keep "about" between 20 and 70 words (now ${words})`,
      })
    }
  })

export type ProjectInput = z.input<typeof projectSchema>
export type Project = z.output<typeof projectSchema>
export type Hue = Project['hue']
export type Shot = NonNullable<Project['cover']>

// Identity helper so project files get types and autocomplete.
export const defineProject = (p: ProjectInput) => p

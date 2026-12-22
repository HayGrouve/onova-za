// What the app drawer remembers about you, in this browser only: the
// projects you pinned, the last few you opened and the news you have already
// been shown. Nothing here is ever sent anywhere. /poveritelnost lists the
// keys: a new one, or a new use of an old one, is a line there too.
//
// Every value is written with a version and read as if a stranger wrote it:
// what does not fit counts as nothing. Storage can be blocked altogether
// (private modes, strict settings, a full quota); then the drawer remembers
// for as long as the page lives.
export const DRAWER_KEYS = {
  pins: 'onova-za:drawer-pins',
  recent: 'onova-za:drawer-recent',
  visit: 'onova-za:drawer-visit',
  // In sessionStorage (app-drawer/launch.ts): set once the drawer has opened
  // by itself, so a reload inside the installed app does not put it back
  // over the page you were reading.
  seen: 'onova-za:drawer-seen',
} as const

type Key = (typeof DRAWER_KEYS)[keyof typeof DRAWER_KEYS]

const VERSION = 1

// One row of the grid.
export const RECENT_MAX = 4
// Far more than there will be projects; a limit so that a broken value cannot
// grow without end.
const PINS_MAX = 60

export type DrawerVisit = {
  // For every project the date of its newest news when you last opened the
  // drawer, or '' when it had none.
  news: Record<string, string>
  // The drawer has opened as the launcher before.
  launcher: boolean
}

export type DrawerMemory = {
  pins: string[]
  recent: string[]
  // Null until the drawer has been opened once.
  visit: DrawerVisit | null
  // When this was read, in ms: news is new or old as of then.
  at: number
}

export const NO_MEMORY: DrawerMemory = {
  pins: [],
  recent: [],
  visit: null,
  at: 0,
}

// What storage refused to take.
const held = new Map<Key, string>()

function read(key: Key): Record<string, unknown> | null {
  try {
    const raw = held.get(key) ?? window.localStorage.getItem(key)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return null
    const record = value as Record<string, unknown>
    return record.v === VERSION ? record : null
  } catch {
    return null
  }
}

function write(key: Key, value: object) {
  const raw = JSON.stringify({ v: VERSION, ...value })
  try {
    window.localStorage.setItem(key, raw)
    held.delete(key)
  } catch {
    held.set(key, raw)
  }
}

const isSlug = (value: unknown): value is string =>
  typeof value === 'string' &&
  value.length <= 80 &&
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)

const slugList = (value: unknown, max: number) =>
  Array.isArray(value) ? [...new Set(value.filter(isSlug))].slice(0, max) : []

function parseVisit(value: Record<string, unknown> | null): DrawerVisit | null {
  if (!value || typeof value.news !== 'object' || value.news === null) {
    return null
  }
  return {
    news: Object.fromEntries(
      Object.entries(value.news).filter(
        (entry): entry is [string, string] =>
          isSlug(entry[0]) &&
          typeof entry[1] === 'string' &&
          /^(\d{4}-\d{2}-\d{2})?$/.test(entry[1]),
      ),
    ),
    launcher: value.launcher === true,
  }
}

export function readDrawerMemory(): DrawerMemory {
  return {
    pins: slugList(read(DRAWER_KEYS.pins)?.slugs, PINS_MAX),
    recent: slugList(read(DRAWER_KEYS.recent)?.slugs, RECENT_MAX),
    visit: parseVisit(read(DRAWER_KEYS.visit)),
    at: Date.now(),
  }
}

export function writePins(slugs: readonly string[]) {
  write(DRAWER_KEYS.pins, { slugs: slugs.slice(0, PINS_MAX) })
}

// The newest first, each project once.
export function rememberOpened(slug: string) {
  const before = slugList(read(DRAWER_KEYS.recent)?.slugs, RECENT_MAX)
  write(DRAWER_KEYS.recent, {
    slugs: [slug, ...before.filter((s) => s !== slug)].slice(0, RECENT_MAX),
  })
}

type HasNews = { slug: string; news?: { date: string } }

// The drawer is open: whatever news its projects carry, you have now seen.
export function rememberVisit(items: readonly HasNews[], launcher: boolean) {
  const before = parseVisit(read(DRAWER_KEYS.visit))
  write(DRAWER_KEYS.visit, {
    news: Object.fromEntries(items.map((i) => [i.slug, i.news?.date ?? ''])),
    launcher: launcher || before?.launcher === true,
  })
}

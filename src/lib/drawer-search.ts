import type { DrawerItem } from './app-drawer'

// Typing in the app drawer: the за-фраза, the name and the slug all find a
// project, with or without "онова за", in Cyrillic or in Latin. So do the
// words people call the thing itself, in Bulgarian and in English (`search`
// in the project's file).

// The official Bulgarian transliteration, a letter at a time.
const LATIN: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sht',
  ъ: 'a',
  ь: 'y',
  ю: 'yu',
  я: 'ya',
}

// Both sides of a comparison go through this, so it only has to be the same
// for spellings of one word: "диктум" and "dictum", "camping" and "kamping",
// "keik" and "keyk".
export function fold(text: string) {
  return text
    .toLocaleLowerCase('bg')
    .replace(/\p{L}/gu, (letter) => LATIN[letter] ?? letter)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/c(?!h)/g, 'k')
    .replace(/[yj]/g, 'i')
    .replace(/w/g, 'v')
    .replace(/(\p{L})\1+/gu, '$1')
}

// How people write Bulgarian on a Latin keyboard, which is mostly not the
// official way: "recepti", "kuhnq", "kushta", "jilishte", "6kaf". A letter
// not in here is written as itself, or as LATIN has it.
const TYPED: Record<string, string[]> = {
  в: ['v', 'w'],
  ж: ['zh', 'j'],
  й: ['y', 'i', 'j'],
  у: ['u', 'y'],
  х: ['h', 'x'],
  ц: ['ts', 'c', 'tz'],
  ч: ['ch', '4'],
  ш: ['sh', '6'],
  щ: ['sht', '6t'],
  ъ: ['a', 'y', 'u'],
  ь: ['y', 'i', 'j'],
  ю: ['yu', 'iu', 'ju', 'u'],
  я: ['ya', 'q', 'ia', 'ja'],
}

// Whether `typed` is how someone would write the beginning of `word`.
function spells(word: string, typed: string): boolean {
  if (!word) return false
  const letter = word[0]
  const ways = TYPED[letter] ?? [LATIN[letter] ?? letter]
  return ways.some(
    (way) =>
      way.startsWith(typed) ||
      (typed.startsWith(way) && spells(word.slice(1), typed.slice(way.length))),
  )
}

// Every project is "онова за" something, so those two words say nothing about
// which one: they are left out of what is searched and of what was typed.
const PHRASE = ['онова', 'за', 'onova', 'za']

const words = (text: string) =>
  text
    .toLocaleLowerCase('bg')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word && !PHRASE.includes(word))

// What was typed, both ways it can be read.
type Query = { folded: string; typed: string }

// It starts `text` at its first word, or at any.
function starts(text: string, { folded, typed }: Query, anywhere = true) {
  const all = words(text)
  return all.some((_, i) => {
    if (i > 0 && !anywhere) return false
    const rest = all.slice(i).join(' ')
    return fold(rest).startsWith(folded) || spells(rest, typed)
  })
}

// 0: the за-фраза starts with it. 1: some word of the за-фраза, the name or
// the slug does. 2: it is somewhere inside them. 3: it starts a word of
// `search`. 4: each word typed starts one of those. Undefined: not this
// project.
function rank(item: DrawerItem, query: Query) {
  if (starts(item.za, query, false)) return 0
  const names = [item.za, item.name, item.slug]
  if (names.some((name) => starts(name, query))) return 1
  // One letter, however many times, finds only what is called something with
  // it: it says nothing about what is inside or about what a thing is for.
  if (query.folded.length < 2) return undefined
  if (
    query.folded.length > 2 &&
    names.some((name) => fold(words(name).join(' ')).includes(query.folded))
  )
    return 2
  if (item.search.some((word) => starts(word, query))) return 3
  // "детска градина", "къща под наем": every word on its own. The little ones
  // between them say nothing.
  const each = words(query.typed).filter((word) => word.length > 3)
  const all = [...names, ...item.search]
  if (
    each.length > 1 &&
    each.every((word) =>
      all.some((text) => starts(text, { folded: fold(word), typed: word })),
    )
  )
    return 4
  return undefined
}

// The best match first, then the order the drawer has them in. Null while
// nothing has been asked for yet: an empty field, or "онова за" on its way to
// a word.
export function searchDrawer(
  items: readonly DrawerItem[],
  text: string,
): DrawerItem[] | null {
  const typed = words(text).join(' ')
  const query = { folded: fold(typed), typed }
  if (!query.folded) return null
  const found = items
    .flatMap((item) => {
      const r = rank(item, query)
      return r === undefined ? [] : [{ item, r }]
    })
    .sort((a, b) => a.r - b.r)
    .map(({ item }) => item)
  const onItsWay = PHRASE.some((word) => word.startsWith(typed))
  return found.length === 0 && onItsWay ? null : found
}

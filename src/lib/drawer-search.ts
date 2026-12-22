import type { DrawerItem } from './app-drawer'

// Typing in the app drawer: the за-фраза, the name, "онова за" and the
// за-фраза, and the slug all find a project, in Cyrillic or in Latin. So do
// the words people call the thing itself, in Bulgarian and in English
// (`search` in the project's file).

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

// 0: the за-фраза starts with it. 1: some word starts with it. 2: it is
// somewhere inside a word. 3: it starts a word of `search`. Undefined: not
// this project.
function rank(item: DrawerItem, query: string) {
  if (fold(item.za).startsWith(query)) return 0
  const words = [`онова за ${item.za}`, item.name, item.slug].map(
    (text) => ` ${fold(text)}`,
  )
  if (words.some((text) => text.includes(` ${query}`))) return 1
  // One letter says nothing about what is inside or about a thing's kind.
  if (query.length < 2) return undefined
  if (words.some((text) => text.includes(query))) return 2
  if (item.search.some((word) => ` ${fold(word)}`.includes(` ${query}`)))
    return 3
  return undefined
}

// The best match first, then the order the drawer has them in.
export function searchDrawer(
  items: readonly DrawerItem[],
  typed: string,
): DrawerItem[] {
  const query = fold(typed)
  if (!query) return []
  return items
    .flatMap((item) => {
      const r = rank(item, query)
      return r === undefined ? [] : [{ item, r }]
    })
    .sort((a, b) => a.r - b.r)
    .map(({ item }) => item)
}

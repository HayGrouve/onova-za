import { describe, expect, it } from 'vitest'

import { isOpenKey } from '@/components/app-drawer/use-open-key'
import { drawerGroups } from '@/lib/app-drawer'
import { fold, searchDrawer } from '@/lib/drawer-search'
import { projects } from '@/lib/projects'

const items = drawerGroups(projects).flatMap((g) => g.items)
const find = (typed: string) => searchDrawer(items, typed).map((i) => i.slug)

describe('searchDrawer', () => {
  it.each([
    ['сметката', 'onova-za-smetkata'],
    ['СМЕТ', 'onova-za-smetkata'],
    ['smetkata', 'onova-za-smetkata'],
    ['онова за сме', 'onova-za-smetkata'],
    ['onova za sme', 'onova-za-smetkata'],
    ['dictum', 'dictum'],
    ['Диктум', 'dictum'],
    ['prikazkite', 'dictum'],
    ['къмп', 'spisak-za-kamping'],
    ['kamping', 'spisak-za-kamping'],
    ['camping', 'spisak-za-kamping'],
    ['keik', 'pops-and-love'],
    ['pops', 'pops-and-love'],
    ['какрински', 'a-el-key'],
    ['илинденче', 'ilindenche'],
    ['gradina', 'ilindenche'],
  ])('finds %s', (typed, slug) => {
    expect(find(typed)[0]).toBe(slug)
  })

  it.each([
    ['рецепти', 'onova-za-kuhnyata'],
    ['retsepti', 'onova-za-kuhnyata'],
    ['recipes', 'onova-za-kuhnyata'],
    ['дневник', 'onova-za-kafeto'],
    ['coffee', 'onova-za-kafeto'],
  ])('finds what it is about: %s', (typed, slug) => {
    expect(find(typed)[0]).toBe(slug)
  })

  it('finds every project by each of its own words', () => {
    for (const p of projects) {
      expect(p.search, p.slug).toBeDefined()
      for (const typed of p.search ?? []) {
        expect(find(typed), typed).toContain(p.slug)
      }
    }
  })

  it('puts a name before a word about a thing', () => {
    const item = (slug: string, za: string, search: string[]) => ({
      ...items[0],
      slug,
      name: za,
      za,
      search,
    })
    const two = [item('a', 'кухнята', ['кафе']), item('b', 'кафето', [])]
    expect(searchDrawer(two, 'кафе').map((i) => i.slug)).toEqual(['b', 'a'])
    // One letter finds names only.
    expect(searchDrawer(two, 'к').map((i) => i.slug)).toEqual(['a', 'b'])
    expect(searchDrawer([item('a', 'x', ['кафе'])], 'к')).toEqual([])
  })

  it('finds every project by its за-фраза, name and slug', () => {
    for (const p of projects) {
      for (const typed of [p.za, fold(p.za), p.name, p.slug]) {
        expect(find(typed), typed).toContain(p.slug)
      }
    }
  })

  it('puts a за-фраза that starts with it first, then registry order', () => {
    const k = find('к')
    const starts = items.filter((i) => i.za.startsWith('к')).map((i) => i.slug)
    expect(k.slice(0, starts.length)).toEqual(starts)
  })

  it('finds nothing for nothing and for what is not there', () => {
    expect(find('')).toEqual([])
    expect(find('  !')).toEqual([])
    expect(find('велосипед')).toEqual([])
  })
})

describe('the key that opens the drawer', () => {
  const press = (key: string, code: string, extra = {}) => ({
    key,
    code,
    ctrlKey: true,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    ...extra,
  })

  it('is K as printed, whatever layout is on', () => {
    // QWERTY, Bulgarian phonetic, БДС, and Dvorak, where K sits on V.
    for (const [key, code] of [
      ['k', 'KeyK'],
      ['K', 'KeyK'],
      ['к', 'KeyK'],
      ['н', 'KeyK'],
      ['k', 'KeyV'],
    ]) {
      expect(isOpenKey(press(key, code), false), `${key} ${code}`).toBe(true)
    }
    expect(isOpenKey(press('t', 'KeyK'), false)).toBe(false)
    expect(isOpenKey(press('к', 'KeyR'), false)).toBe(false)
  })

  it('needs Ctrl, or ⌘ on a Mac, and nothing else', () => {
    const cmd = { ctrlKey: false, metaKey: true }
    expect(isOpenKey(press('k', 'KeyK', cmd), true)).toBe(true)
    expect(isOpenKey(press('k', 'KeyK', cmd), false)).toBe(false)
    expect(isOpenKey(press('k', 'KeyK'), true)).toBe(false)
    expect(isOpenKey(press('k', 'KeyK', { ctrlKey: false }), false)).toBe(false)
    expect(isOpenKey(press('k', 'KeyK', { shiftKey: true }), false)).toBe(false)
    expect(isOpenKey(press('k', 'KeyK', { altKey: true }), false)).toBe(false)
  })
})

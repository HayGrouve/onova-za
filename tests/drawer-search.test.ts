import { describe, expect, it } from 'vitest'

import { isOpenKey } from '@/components/app-drawer/use-open-key'
import { drawerGroups } from '@/lib/app-drawer'
import { fold, searchDrawer } from '@/lib/drawer-search'
import { projects } from '@/lib/projects'

const items = drawerGroups(projects).flatMap((g) => g.items)
const find = (typed: string) =>
  (searchDrawer(items, typed) ?? []).map((i) => i.slug)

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
      for (const typed of p.search) {
        expect(find(typed), typed).toContain(p.slug)
      }
    }
  })

  it.each([
    ['recepti', 'onova-za-kuhnyata'],
    ['kuhnq', 'onova-za-kuhnyata'],
    ['kuhnia', 'onova-za-kuhnyata'],
    ['kushta', 'onova-za-imotite'],
    ['kyshta', 'onova-za-imotite'],
    ['jilishte', 'onova-za-imotite'],
    ['jili6te', 'onova-za-imotite'],
    ['kymping', 'spisak-za-kamping'],
    ['spisyk', 'spisak-za-kamping'],
    ['porychki', 'onova-za-klientite'],
    ['pora4ki', 'onova-za-klientite'],
    ['wku', 'pops-and-love'],
    ['xrana', 'onova-za-kuhnyata'],
    ['onova za kuhnq', 'onova-za-kuhnyata'],
  ])('reads Bulgarian however it is written in Latin: %s', (typed, slug) => {
    expect(find(typed)[0]).toBe(slug)
  })

  it.each([
    ['апартамент', 'onova-za-imotite'],
    ['диван', 'a-el-key'],
    ['ресторант', 'onova-za-smetkata'],
    ['рецепта', 'onova-za-kuhnyata'],
    ['мелачка', 'onova-za-kafeto'],
    ['палатка', 'spisak-za-kamping'],
    ['микрофон', 'dictum'],
    ['календар', 'onova-za-klientite'],
    ['десерт', 'pops-and-love'],
    ['ясла', 'ilindenche'],
  ])('finds a project by a word people would try: %s', (typed, slug) => {
    expect(find(typed)[0]).toBe(slug)
  })

  it('never finds a project by the words they all share', () => {
    // On the way to a word, nothing has been asked for yet: the whole grid
    // stays, and Enter opens nothing.
    for (const typed of [
      'з',
      'z',
      'за',
      'za',
      'о',
      'онова',
      'onova',
      'онова за',
      'onova za ',
      'онова з',
    ]) {
      expect(searchDrawer(items, typed), typed).toBeNull()
    }
    expect(searchDrawer(items, 'zzz')).toEqual([])
    expect(searchDrawer(items, 'ззз')).toEqual([])
    expect(find('онова за сметката')).toEqual(find('сметката'))
    expect(find('Списък за къмпинг')).toEqual(['spisak-za-kamping'])
  })

  it('finds with one letter only what is called something with it', () => {
    for (const typed of ['д', 'd']) {
      expect(new Set(find(typed))).toEqual(new Set(['dictum', 'ilindenche']))
    }
    // In "рецепти" and in "ресторант", but in nobody's name.
    expect(find('р')).toEqual([])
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
    expect(searchDrawer(two, 'кафе')?.map((i) => i.slug)).toEqual(['b', 'a'])
    // One letter finds names only.
    expect(searchDrawer(two, 'к')?.map((i) => i.slug)).toEqual(['a', 'b'])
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
    expect(find('фръцфръц')).toEqual([])
  })

  it('finds a project by several words, in any form it is known by', () => {
    expect(find('детска градина')).toEqual(['ilindenche'])
    expect(find('detska gradina')).toEqual(['ilindenche'])
    expect(find('къща под наем')).toEqual(['onova-za-imotite'])
    expect(find('детска фръцфръц')).toEqual([])
  })

  it('does not look inside words for two letters', () => {
    expect(find('ка').length).toBeLessThan(items.length)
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

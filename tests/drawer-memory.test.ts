import { readFileSync } from 'node:fs'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type * as Memory from '@/lib/drawer-memory'

// What the drawer keeps in localStorage (lib/drawer-memory).
let store: Map<string, string>
let blocked: boolean
let memory: typeof Memory

beforeEach(async () => {
  store = new Map()
  blocked = false
  const guard = <T>(run: () => T) => {
    if (blocked) throw new Error('storage is blocked')
    return run()
  }
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => guard(() => store.get(k) ?? null),
      setItem: (k: string, v: string) => guard(() => void store.set(k, v)),
    },
  })
  vi.resetModules()
  memory = await import('@/lib/drawer-memory')
})
afterEach(() => vi.unstubAllGlobals())

const { DRAWER_KEYS } = await import('@/lib/drawer-memory')

describe('drawer memory', () => {
  it('starts with nothing', () => {
    expect(memory.readDrawerMemory()).toMatchObject({
      pins: [],
      recent: [],
      visit: null,
    })
  })

  it('gives back what it was told, with a version', () => {
    memory.writePins(['dictum', 'a-el-key'])
    expect(memory.readDrawerMemory().pins).toEqual(['dictum', 'a-el-key'])
    expect(JSON.parse(store.get(DRAWER_KEYS.pins) ?? '')).toEqual({
      v: 1,
      slugs: ['dictum', 'a-el-key'],
    })
  })

  it('keeps the last four opened, newest first, each once', () => {
    for (const slug of ['a', 'b', 'c', 'b', 'd', 'e']) {
      memory.rememberOpened(slug)
    }
    expect(memory.readDrawerMemory().recent).toEqual(['e', 'd', 'b', 'c'])
  })

  it('remembers the news you saw and that the launcher has opened', () => {
    const items = [{ slug: 'a', news: { date: '2026-12-21' } }, { slug: 'b' }]
    memory.rememberVisit(items, true)
    memory.rememberVisit(items, false)
    expect(memory.readDrawerMemory().visit).toEqual({
      news: { a: '2026-12-21', b: '' },
      launcher: true,
    })
  })

  it('reads anything that does not fit as nothing', () => {
    for (const raw of [
      '',
      'null',
      '[]',
      '"x"',
      '{',
      '{"slugs":["a"]}',
      '{"v":2,"slugs":["a"],"news":{}}',
      '{"v":1,"slugs":"a","news":null}',
    ]) {
      for (const key of Object.values(DRAWER_KEYS)) store.set(key, raw)
      expect(memory.readDrawerMemory(), raw).toMatchObject({
        pins: [],
        recent: [],
        visit: null,
      })
    }
    store.set(
      DRAWER_KEYS.pins,
      '{"v":1,"slugs":["a","a",7,"<b>","../x",null,"b"]}',
    )
    store.set(
      DRAWER_KEYS.visit,
      '{"v":1,"news":{"a":"soon","b":"2026-12-01","__proto__":"","C":""}}',
    )
    expect(memory.readDrawerMemory()).toMatchObject({
      pins: ['a', 'b'],
      visit: { news: { b: '2026-12-01' }, launcher: false },
    })
  })

  it('works for as long as the page lives when storage is blocked', () => {
    blocked = true
    memory.writePins(['a'])
    memory.rememberOpened('b')
    expect(memory.readDrawerMemory()).toMatchObject({
      pins: ['a'],
      recent: ['b'],
    })
    // Storage is back: the next change goes there again.
    blocked = false
    memory.writePins(['c'])
    expect(store.get(DRAWER_KEYS.pins)).toContain('"c"')
    expect(memory.readDrawerMemory().pins).toEqual(['c'])
  })

  it('is on the privacy page, every key', () => {
    const page = readFileSync('src/app/poveritelnost/page.tsx', 'utf8')
    for (const key of Object.values(DRAWER_KEYS)) expect(page).toContain(key)
  })
})

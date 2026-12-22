import { describe, expect, it } from 'vitest'

import { screenRows } from '@/components/project/screen-rows'
import type { Shot } from '@/lib/project-schema'

const shot = (frame: Shot['frame'], alt: string) => ({ frame, alt }) as Shot
const phones = (n: number) =>
  Array.from({ length: n }, (_, i) => shot('phone', `p${i}`))
const rows = (screens: Shot[]) =>
  screenRows(screens).map((row) => row.map((s) => s.alt))

describe('screenRows', () => {
  it('puts up to three phones in a row, and four in two pairs', () => {
    expect(rows(phones(1))).toEqual([['p0']])
    expect(rows(phones(3))).toEqual([['p0', 'p1', 'p2']])
    expect(rows(phones(4))).toEqual([
      ['p0', 'p1'],
      ['p2', 'p3'],
    ])
  })

  it('gives every window a row of its own, in the order they come', () => {
    expect(
      rows([shot('browser', 'a'), ...phones(2), shot('bare', 'b')]),
    ).toEqual([['a'], ['p0', 'p1'], ['b']])
  })

  it('has nothing to hang without screens', () => {
    expect(rows([])).toEqual([])
  })
})

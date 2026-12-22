import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import {
  COLUMNS,
  layCells,
  moved,
  slotAt,
  step,
  stepSlot,
} from '@/lib/drawer-grid'

// a b c .
// d e f g
// h . i      (the dot is an empty place)
const cells = layCells([
  ['a', 'b', 'c'],
  ['d', 'e', 'f', 'g', 'h', null, 'i'],
])
const go = (from: string, key: string) => {
  const to = step(
    cells,
    cells.findIndex((c) => c.value === from),
    key,
  )
  return to === undefined ? undefined : cells[to].value
}

describe('the drawer grid', () => {
  it('is as wide as the stylesheet draws it', () => {
    const css = readFileSync(
      'src/components/app-drawer/app-drawer.module.css',
      'utf8',
    )
    expect(css).toContain(`repeat(${COLUMNS}, minmax(0, 1fr))`)
  })

  it('walks left and right in reading order, across groups', () => {
    expect(go('c', 'ArrowRight')).toBe('d')
    expect(go('d', 'ArrowLeft')).toBe('c')
    expect(go('h', 'ArrowRight')).toBe('i')
    expect(go('a', 'ArrowLeft')).toBe('a')
    expect(go('i', 'ArrowRight')).toBe('i')
  })

  it('walks up and down by column, and to the nearest one when it is empty', () => {
    expect(go('b', 'ArrowDown')).toBe('e')
    expect(go('e', 'ArrowDown')).toBe('h')
    expect(go('g', 'ArrowDown')).toBe('i')
    expect(go('g', 'ArrowUp')).toBe('c')
    expect(go('i', 'ArrowUp')).toBe('f')
    expect(go('a', 'ArrowUp')).toBe('a')
    expect(go('h', 'ArrowDown')).toBe('h')
  })

  it('knows Home and End and leaves every other key alone', () => {
    expect(go('e', 'Home')).toBe('a')
    expect(go('e', 'End')).toBe('i')
    expect(go('e', 'Enter')).toBeUndefined()
    expect(step([], 0, 'ArrowDown')).toBeUndefined()
  })

  it('moves a lifted project within the list', () => {
    expect(stepSlot(0, 6, 'ArrowLeft')).toBe(0)
    expect(stepSlot(1, 6, 'ArrowDown')).toBe(5)
    expect(stepSlot(4, 6, 'ArrowDown')).toBe(5)
    expect(stepSlot(5, 6, 'ArrowUp')).toBe(1)
    expect(stepSlot(3, 6, 'End')).toBe(5)
    expect(stepSlot(3, 6, 'a')).toBeUndefined()
    expect(moved(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a'])
    expect(moved(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
    expect(moved(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c'])
  })

  it('finds the place under a point, never past the last one', () => {
    const grid = { width: 400, height: 200, rows: 2 }
    expect(slotAt({ x: 10, y: 10 }, grid, 6)).toBe(0)
    expect(slotAt({ x: 399, y: 10 }, grid, 6)).toBe(3)
    expect(slotAt({ x: 110, y: 150 }, grid, 6)).toBe(5)
    expect(slotAt({ x: 390, y: 150 }, grid, 6)).toBe(5)
    expect(slotAt({ x: -50, y: -50 }, grid, 6)).toBe(0)
  })
})

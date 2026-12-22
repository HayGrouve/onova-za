import { describe, expect, it } from 'vitest'

import { type Pose, poseAt } from '@/components/board/flight'

const board: Pose = { x: 200, y: 500, w: 200, h: 125, tilt: 2 }
const cover: Pose = { x: 900, y: 300, w: 500, h: 312, tilt: -2.5 }
const phone: Pose = { x: 250, y: 300, w: 180, h: 390, tilt: 2.5 }
const window: Pose = { x: 220, y: 620, w: 240, h: 150, tilt: 2 }

const frames = (from: Pose, to: Pose) =>
  Array.from({ length: 101 }, (_, i) => poseAt(from, to, i / 100))

describe('a screen in the air', () => {
  it('leaves and lands exactly where it hangs', () => {
    for (const [from, to] of [
      [board, cover],
      [cover, board],
      [phone, window],
    ] as const) {
      const start = poseAt(from, to, 0)
      expect(start).toMatchObject({ x: from.x, y: from.y, tilt: from.tilt })
      expect(start.sx * to.w).toBeCloseTo(from.w)
      const end = poseAt(from, to, 1)
      expect(end.x).toBeCloseTo(to.x)
      expect(end.y).toBeCloseTo(to.y)
      expect(end.tilt).toBeCloseTo(to.tilt)
      expect([end.sx, end.sy]).toEqual([1, 1])
    }
  })

  it('is straight while it is carried and swings once it hangs', () => {
    const all = frames(board, cover)
    expect(all.slice(25, 60).every((f) => f.tilt === 0)).toBe(true)
    expect(Math.min(...all.map((f) => f.tilt))).toBeLessThan(cover.tilt * 1.2)
  })

  it('only grows on its way to something larger', () => {
    const sizes = frames(board, cover).map((f) => f.sx)
    expect(sizes).toEqual([...sizes].sort((a, b) => a - b))
  })

  it('turns over early when the two pictures differ, and only then', () => {
    const thinnest = (from: Pose, to: Pose) => {
      const wide = frames(from, to).map((f) => f.sx)
      return wide.indexOf(Math.min(...wide))
    }
    expect([12, 13]).toContain(thinnest(phone, window))
    expect(thinnest(board, cover)).toBe(0)
  })
})

import { describe, expect, it } from 'vitest'

import { type Pose, poseAt } from '@/components/board/flight'

const board: Pose = { x: 200, y: 500, w: 200, h: 125, tilt: 2 }
const cover: Pose = { x: 900, y: 300, w: 500, h: 312, tilt: -2.5 }
const small: Pose = { x: 80, y: 300, w: 109, h: 236, tilt: 2.5 }
const large: Pose = { x: 270, y: 500, w: 203, h: 439, tilt: 2.5 }

const frames = (from: Pose, to: Pose) =>
  Array.from({ length: 101 }, (_, i) => poseAt(from, to, i / 100))

describe('a screen in the air', () => {
  it('leaves and lands exactly where it hangs', () => {
    for (const [from, to] of [
      [board, cover],
      [cover, board],
      [small, large],
    ] as const) {
      const start = poseAt(from, to, 0)
      expect(start).toMatchObject({ x: from.x, y: from.y, tilt: from.tilt })
      expect(start.size * to.w).toBeCloseTo(from.w)
      const end = poseAt(from, to, 1)
      expect(end.x).toBeCloseTo(to.x)
      expect(end.y).toBeCloseTo(to.y)
      expect(end.tilt).toBeCloseTo(to.tilt)
      expect(end.size).toBe(1)
    }
  })

  it('is straight while it is carried and swings once it hangs', () => {
    const all = frames(board, cover)
    expect(all.slice(25, 60).every((f) => f.tilt === 0)).toBe(true)
    expect(Math.min(...all.map((f) => f.tilt))).toBeLessThan(cover.tilt * 1.2)
  })

  it('only grows on its way to something larger, and only shrinks back', () => {
    for (const [from, to] of [
      [board, cover],
      [small, large],
    ] as const) {
      const up = frames(from, to).map((f) => f.size)
      expect(up).toEqual([...up].sort((a, b) => a - b))
      const down = frames(to, from).map((f) => f.size)
      expect(down).toEqual([...down].sort((a, b) => b - a))
    }
  })
})

import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'

import { allowed, distance, huesIn, pickHue } from '../scripts/pick-hue.mjs'

// The minimum distance from `h` to any hue in `taken`.
const nearest = (h: number, taken: number[]) =>
  Math.min(...taken.map((t) => distance(h, t)))

describe('pickHue (pnpm new:project)', () => {
  it('measures round the circle', () => {
    expect(distance(10, 350)).toBe(20)
    expect(distance(350, 10)).toBe(20)
    expect(distance(0, 180)).toBe(180)
    expect(distance(90, 90)).toBe(0)
  })

  it('takes the middle of the widest gap', () => {
    expect(pickHue([0, 100])).toBe(230)
    expect(pickHue([0])).toBe(180)
  })

  it('wraps past 360', () => {
    // The widest gap runs from 200 round to 100; its middle is 330.
    expect(pickHue([100, 200])).toBe(330)
    expect(pickHue([60, 120, 180, 240])).toBe(330)
    expect(pickHue([200, 330])).toBe(85)
  })

  it('never picks 270 to 320', () => {
    // The middle (280, 300) is off limits: the nearer edge that is farther
    // from the taken hue wins.
    expect(pickHue([100])).toBe(269)
    expect(pickHue([120])).toBe(321)
    for (let t = 0; t < 360; t += 7) expect(allowed(pickHue([t]))).toBe(true)
  })

  it('is as far from the taken hues as any allowed hue', () => {
    const taken = [64, 245, 125, 350, 190, 38, 150]
    const pick = pickHue(taken)
    for (let h = 0; h < 360; h++) {
      if (allowed(h))
        expect(nearest(pick, taken)).toBeGreaterThanOrEqual(nearest(h, taken))
    }
  })

  it('keeps the old default with no projects yet', () => {
    expect(pickHue([])).toBe(200)
  })

  it('reads every project hue from the index files', () => {
    const dir = fileURLToPath(
      new URL('../src/content/projects', import.meta.url),
    )
    const sources = readdirSync(dir).map((name) =>
      readFileSync(`${dir}/${name}/index.ts`, 'utf8'),
    )
    // A project without a colour of its own takes no hue from the others.
    const hues = registry.map((p) => p.hue).filter((h) => h !== 'none')
    expect(huesIn(sources).sort()).toEqual(hues.sort())
  })
})

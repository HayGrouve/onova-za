import { clampChroma, wcagContrast } from 'culori'
import { describe, expect, it } from 'vitest'

import { glyph } from '@/components/app-drawer/glyph'
import { SILHOUETTES, type SilhouetteName } from '@/lib/silhouettes'

// The glyph of a project's icon is drawn in a deep ink of the project's hue
// on a tile lit in that hue (components/app-drawer/project-icon). The tile
// shades off towards one corner, so the ink is held against its darkest
// stop. The same lightness and chroma as project-icon.module.css, for every
// hue the schema accepts.
const color = (l: number, c: number, h: number) =>
  clampChroma({ mode: 'oklch' as const, l, c, h }, 'oklch')

const allowedHues = Array.from({ length: 360 }, (_, h) => h).filter(
  (h) => h < 270 || h > 320,
)

describe('project icon', () => {
  it('keeps the glyph readable on its tile for every hue, light and dark', () => {
    const failing = allowedHues.filter((h) => {
      const light = wcagContrast(color(0.27, 0.07, h), color(0.78, 0.14, h))
      const dark = wcagContrast(color(0.2, 0.06, h), color(0.68, 0.145, h))
      return light < 4.5 || dark < 4.5
    })
    expect(failing).toEqual([])
  })

  it('draws the Контур of the project, whole and inside its tile', () => {
    for (const name of Object.keys(SILHOUETTES) as SilhouetteName[]) {
      const { d, viewBox } = glyph(name)
      const shape = SILHOUETTES[name]
      // The board's own path, or one drawn again for this size that stays in
      // the same box.
      if (d !== shape.d) {
        expect(['receipt', 'cakepops'], name).toContain(name)
        for (const [, px, py] of d.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)) {
          expect(Number(px), name).toBeGreaterThanOrEqual(0)
          expect(Number(px), name).toBeLessThanOrEqual(shape.w)
          expect(Number(py), name).toBeGreaterThanOrEqual(0)
          expect(Number(py), name).toBeLessThanOrEqual(shape.h)
        }
      }
      const [x, y, side] = viewBox.split(' ').map(Number)
      expect(x, name).toBeLessThan(0)
      expect(y, name).toBeLessThan(0)
      expect(x + side, name).toBeGreaterThan(shape.w)
      expect(y + side, name).toBeGreaterThan(shape.h)
    }
  })
})

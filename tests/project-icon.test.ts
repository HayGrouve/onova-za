import { clampChroma, wcagContrast } from 'culori'
import { describe, expect, it } from 'vitest'

// The glyph of a project's icon is drawn in --tint on its tile
// (components/app-drawer/project-icon): the project's --wash in light, and
// in dark a lighter, fuller wash that only the tile uses. The same lightness
// and chroma as globals.css and project-icon.module.css, for every hue the
// schema accepts.
const color = (l: number, c: number, h: number) =>
  clampChroma({ mode: 'oklch' as const, l, c, h }, 'oklch')

const allowedHues = Array.from({ length: 360 }, (_, h) => h).filter(
  (h) => h < 270 || h > 320,
)

describe('project icon', () => {
  it('keeps the glyph readable on its tile for every hue, light and dark', () => {
    const failing = allowedHues.filter((h) => {
      const light = wcagContrast(color(0.5, 0.17, h), color(0.94, 0.03, h))
      const dark = wcagContrast(color(0.76, 0.14, h), color(0.29, 0.045, h))
      return light < 4.5 || dark < 4.5
    })
    expect(failing).toEqual([])
  })
})

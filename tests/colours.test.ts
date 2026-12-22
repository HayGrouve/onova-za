import { readFileSync } from 'node:fs'

import { wcagContrast } from 'culori'
import { describe, expect, it } from 'vitest'

// The three things that are painted (globals.css) and the text that stands
// on them. Read from the stylesheet, so a colour cannot change past this.
const css = readFileSync('src/app/globals.css', 'utf8')
const onBoard = css.slice(css.indexOf('--background: var(--board)'))
const onPlate = css.slice(css.indexOf('--background: var(--plate)'))

function pair(source: string, name: string) {
  const [, light, dark] =
    new RegExp(
      `--${name}:\\s*light-dark\\(\\s*(#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})`,
    ).exec(source) ?? []
  if (!light || !dark) throw new Error(`No --${name} in globals.css`)
  return { light, dark }
}

const grounds = {
  board: { page: pair(css, 'board'), block: pair(css, 'contour') },
  plate: { page: pair(css, 'plate'), block: pair(onPlate, 'surface') },
}

describe.each(['light', 'dark'] as const)('text in %s', (theme) => {
  const inks = {
    board: {
      foreground: pair(onBoard, 'foreground'),
      muted: pair(onBoard, 'muted-foreground'),
      destructive: pair(onBoard, 'destructive'),
    },
    plate: {
      foreground: pair(css, 'plate-ink'),
      muted: pair(onPlate, 'muted-foreground'),
      destructive: pair(onPlate, 'destructive'),
    },
  }

  it.each(['board', 'plate'] as const)('holds 4.5:1 on the %s', (where) => {
    for (const [ink, colour] of Object.entries(inks[where])) {
      for (const [ground, paint] of Object.entries(grounds[where])) {
        expect(
          wcagContrast(colour[theme], paint[theme]),
          `${ink} on ${ground}`,
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('draws the edge of a field at 3:1 on the plate', () => {
    expect(
      wcagContrast(
        pair(onPlate, 'control-line')[theme],
        grounds.plate.page[theme],
      ),
    ).toBeGreaterThanOrEqual(3)
  })
})

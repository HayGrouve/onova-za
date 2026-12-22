import { describe, expect, it } from 'vitest'

import { widthsFor } from '../scripts/screenshots.mjs'

describe('screenshots resized before the build', () => {
  it('ends on the width of the screenshot and never makes a larger one', () => {
    expect(widthsFor(1440).at(-1)).toBe(1440)
    expect(widthsFor(780)).toEqual([168, 256, 320, 384, 480, 640, 780])
    expect(widthsFor(640)).toEqual([168, 256, 320, 384, 480, 640])
    expect(widthsFor(100)).toEqual([100])
  })
})

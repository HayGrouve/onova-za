import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

import { registry } from '@/content/registry'

// The files themselves: the tests' import of a picture is a stub. The build
// holds them to their size (lib/project-schema).
const file = (slug: string) =>
  fileURLToPath(
    new URL(`../src/content/projects/${slug}/icon.png`, import.meta.url),
  )

describe('project icon', () => {
  it.each(registry.map((p) => p.slug))(
    '%s: a small PNG with colour to every edge',
    async (slug) => {
      const image = sharp(file(slug))
      const { format, width, height } = await image.metadata()
      expect({ format, width, height }).toEqual({
        format: 'png',
        width: 192,
        height: 192,
      })
      // The tile and a phone cut the corners; a hole in one would show the
      // glass behind it.
      expect((await image.stats()).isOpaque).toBe(true)
      // Every page fetches all of them (use-icons-ahead.ts).
      expect(statSync(file(slug)).size).toBeLessThan(25_000)
    },
  )
})

import { globSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

// The copy never uses em or en dashes (AGENTS.md). One rule for all of src:
// every line of every source and style file, comments included, so no copy
// slips through a file nobody thought to list.
const src = fileURLToPath(new URL('../src', import.meta.url))
const files = globSync('**/*.{ts,tsx,css}', { cwd: src })

describe('em and en dashes', () => {
  it('finds the source files', () => {
    expect(files.length).toBeGreaterThan(50)
  })

  it('appear nowhere in src', () => {
    const found = files.flatMap((file) =>
      readFileSync(`${src}/${file}`, 'utf8')
        .split('\n')
        .flatMap((line, i) =>
          /[–—]/.test(line) ? [`src/${file}:${i + 1}: ${line.trim()}`] : [],
        ),
    )
    expect(found).toEqual([])
  })
})

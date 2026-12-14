import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

// The workflows that run Playwright do it in Playwright's own image, which
// carries the browsers of one exact version. If the tag and the installed
// @playwright/test drift apart, Playwright looks for browsers the image
// does not have and every spec fails in CI only.
const root = new URL('..', import.meta.url)
const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, root)), 'utf8')

const installed: string = JSON.parse(
  read('node_modules/@playwright/test/package.json'),
).version

const workflowsDir = '.github/workflows/'
// Each workflow without its comments, which may name what it no longer does.
const workflows = readdirSync(fileURLToPath(new URL(workflowsDir, root)))
  .filter((name) => /\.ya?ml$/.test(name))
  .map((name) => ({
    name,
    source: read(`${workflowsDir}${name}`).replace(/^\s*#.*$/gm, ''),
  }))

// The workflows that run Playwright at all.
const usesPlaywright = workflows.filter(({ source }) =>
  /playwright|test:e2e/.test(source),
)

describe('Playwright image in the workflows', () => {
  it('finds the workflows that run Playwright', () => {
    expect(usesPlaywright.map((w) => w.name).sort()).toEqual([
      'ci.yml',
      'preview-e2e.yml',
      'uptime.yml',
    ])
  })

  it.each(usesPlaywright)(
    '$name runs in the image of the installed version',
    ({ source }) => {
      const tags = [
        ...source.matchAll(/image:\s*mcr\.microsoft\.com\/playwright:(\S+)/g),
      ].map((m) => m[1])
      expect(tags.length).toBeGreaterThan(0)
      for (const tag of tags) expect(tag).toBe(`v${installed}-noble`)
    },
  )

  it.each(usesPlaywright)(
    '$name installs no browsers of its own',
    ({ source }) => {
      expect(source).not.toMatch(/playwright install/)
    },
  )
})

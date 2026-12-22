import { expect, test, type Page } from '@playwright/test'

import { publicPages } from './pages'

// What an eager picture is where it does not show (screenshot.tsx). It is in
// the page itself, so there is no file to ask for.
const BLANK =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

// Every picture is a static file made before the build
// (scripts/screenshots.mjs). Vercel's optimiser answers 402 once its monthly
// quota is gone, so no page may ask it for anything.

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.body.scrollHeight)
  for (let y = 0; y < height; y += 600) {
    await page.evaluate((top) => window.scrollTo(0, top), y)
    await page.waitForTimeout(30)
  }
}

for (const path of publicPages) {
  test(`${path} serves its own pictures, in every size it names`, async ({
    page,
    request,
  }) => {
    const optimised: string[] = []
    page.on('request', (r) => {
      if (r.url().includes('/_next/image')) optimised.push(r.url())
    })
    await page.goto(path)
    await scrollThrough(page)

    const { named, broken } = await page.evaluate(async () => {
      const images = [...document.querySelectorAll('main img')].filter(
        (img): img is HTMLImageElement => img instanceof HTMLImageElement,
      )
      const sets = document.querySelectorAll(
        'img[srcset], source[srcset], link[imagesrcset]',
      )
      const urls = [...sets].flatMap((el) =>
        (el.getAttribute('srcset') ?? el.getAttribute('imagesrcset') ?? '')
          .split(', ')
          .map((entry) => entry.split(' ')[0]),
      )
      // What is on the page and not hidden has to have arrived.
      const shown = images.filter((img) => img.offsetWidth > 0)
      await Promise.all(shown.map((img) => img.decode().catch(() => {})))
      return {
        named: [...new Set([...urls, ...images.map((img) => img.src)])],
        broken: shown.filter((i) => !i.naturalWidth).map((i) => i.currentSrc),
      }
    })
    expect(broken).toEqual([])
    expect(optimised).toEqual([])
    expect(named.filter((url) => url.includes('/_next/image'))).toEqual([])

    const answers = await Promise.all(
      named
        .filter((url) => url !== BLANK)
        .map(async (url) => {
          const answer = await request.get(url)
          const { 'content-type': type = '', 'cache-control': cache = '' } =
            answer.headers()
          return { url, status: answer.status(), type, cache }
        }),
    )
    for (const { url, status, type, cache } of answers) {
      expect(status, url).toBe(200)
      expect(type, url).toMatch(/^image\/(avif|webp)$/)
      expect(cache, url).toContain('immutable')
    }
  })
}

test('the image optimiser is off', async ({ request }) => {
  const answer = await request.get('/_next/image?url=%2Fx.webp&w=640&q=75')
  expect(answer.status()).toBe(404)
})

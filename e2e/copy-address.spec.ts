import { expect, test, type Page } from '@playwright/test'

import { site } from '../src/lib/site'

import { watchConsole } from './console'
import { publicPages } from './pages'

const { email } = site.author

// Where the button that opens a letter had no address beside it.
const places = [
  { path: '/', within: '#main section', lang: 'bg' },
  { path: '/za-men', within: 'main header', lang: 'bg' },
  { path: '/en', within: 'main header', lang: 'en' },
  { path: '/proekti/pops-and-love', within: '[data-sticky-cta]', lang: 'bg' },
] as const

const words = {
  bg: {
    copy: 'Копирай адреса',
    copied: 'Копирано',
    done: 'Адресът е копиран.',
    refused: /не позволи копиране/,
  },
  en: {
    copy: 'Copy the address',
    copied: 'Copied',
    done: 'The address is copied.',
    refused: /didn’t allow copying/,
  },
}

async function open(page: Page, { path, within }: (typeof places)[number]) {
  await page.goto(path)
  const place = page.locator(within).first()
  if (within === '[data-sticky-cta]') {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => window.scrollTo(0, 1200))
    await expect(place).toBeVisible()
  }
  return place
}

for (const at of places) {
  const say = words[at.lang]

  test(`the address on ${at.path} is copied with one press`, async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const problems = watchConsole(page)
    const place = await open(page, at)
    await expect(place.getByText(email, { exact: true })).toBeVisible()
    await place.getByRole('button', { name: say.copy }).click()
    await expect(place.getByRole('button', { name: say.copied })).toBeVisible()
    await expect(place.getByRole('status')).toHaveText(say.done)
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      email,
    )
    // It goes back, ready for another press.
    await expect(place.getByRole('button', { name: say.copy })).toBeVisible()
    expect(problems).toEqual([])
  })

  test(`a refused clipboard on ${at.path} leaves the address selected`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException('No.', 'NotAllowedError'))
    })
    const problems = watchConsole(page)
    const place = await open(page, at)
    await place.getByRole('button', { name: say.copy }).click()
    const note = place.getByRole('status')
    await expect(note).toHaveText(say.refused)
    await expect(note).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => String(getSelection()))).toBe(email)
    expect(problems).toEqual([])
  })
}

// The button does nothing on a computer without a mail program, so the
// address always stands with it, in words.
test('no letter button stands without the address', async ({ page }) => {
  let letters = 0
  for (const path of publicPages) {
    await page.goto(path)
    const alone = await page
      .locator('a[href^="mailto:"][href*="?subject="]')
      .evaluateAll(
        (links, address) =>
          links.map((link) =>
            link
              .closest('[data-sticky-cta], [data-cta], header, section')
              ?.textContent.includes(address),
          ),
        email,
      )
    letters += alone.length
    expect(alone, path).toEqual(alone.map(() => true))
  }
  expect(letters).toBeGreaterThan(places.length)
})

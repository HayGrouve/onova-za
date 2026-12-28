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

test('the note of a refusal moves nothing, and goes by itself', async ({
  page,
}) => {
  await page.clock.install()
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('No.'))
  })
  for (const at of places) {
    await page.setViewportSize({ width: 390, height: 844 })
    const place = await open(page, at)
    const copy = place.getByRole('button', { name: words[at.lang].copy })
    const heights = () =>
      page.evaluate(() => [
        document.documentElement.scrollHeight,
        document.querySelector<HTMLElement>('[data-sticky-cta]')?.offsetHeight,
      ])
    const before = await heights()
    await copy.click()
    const note = place.getByRole('status')
    await expect(note).toHaveText(words[at.lang].refused)
    expect(await heights(), at.path).toEqual(before)
    // The address it speaks of is not under it.
    const [over, address] = await Promise.all([
      note.boundingBox(),
      place.getByText(email, { exact: true }).boundingBox(),
    ])
    expect(
      over!.y >= address!.y + address!.height ||
        over!.y + over!.height <= address!.y,
      at.path,
    ).toBe(true)
    // Pressing again starts the time again.
    await page.clock.runFor(7000)
    await copy.click()
    await page.clock.runFor(7000)
    await expect(note).toHaveText(words[at.lang].refused)
    await page.clock.runFor(3500)
    await expect(note).toBeEmpty()
    expect(await page.evaluate(() => String(getSelection()))).toBe(email)
  }
})

// It covers what you read, so it stays low: the address goes from it before
// it gets tall, and still stands at the end of the page.
test('the bar on a client page stays low', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sets its own sizes')
  // Without the slide, which would be measured half way.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const at = async (width: number, height: number, root?: number) => {
    await page.setViewportSize({ width, height })
    await page.goto('/proekti/pops-and-love')
    if (root) {
      await page.addStyleTag({
        content: `html { font-size: ${root}px !important }`,
      })
    }
    await page.evaluate(() => window.scrollTo(0, 1200))
    const bar = page.locator('[data-sticky-cta]')
    await expect(bar).toBeVisible()
    const address = bar.getByText(email, { exact: true })
    const { height: tall } = (await bar.boundingBox())!
    return { bar, address, tall }
  }

  for (const width of [360, 390]) {
    const { bar, address, tall } = await at(width, 844)
    await expect(address).toBeVisible()
    expect(tall, `${width}`).toBeLessThanOrEqual(88)
    // 44px to touch on both, and neither lies over the other.
    const touch = await bar.evaluate((el) =>
      [...el.querySelectorAll('a, button')].map((control) => {
        const r = control.getBoundingClientRect()
        const x = (r.left + r.right) / 2
        let height = 0
        for (let y = 0.5; y < window.innerHeight; y += 1) {
          if (control.contains(document.elementFromPoint(x, y))) height += 1
        }
        return height
      }),
    )
    expect(touch.length).toBe(2)
    expect(Math.min(...touch), `${width}`).toBeGreaterThanOrEqual(43)
  }

  const side = await at(740, 360)
  await expect(side.address).toBeHidden()
  expect(side.tall).toBeLessThanOrEqual(90)

  // Text twice as big: no taller than the title and the button need.
  const big = await at(390, 844, 32)
  await expect(big.address).toBeHidden()
  const alone = await big.bar.evaluate((el) => {
    el.querySelector('[role="status"]')!.parentElement!.remove()
    return el.getBoundingClientRect().height
  })
  expect(big.tall).toBe(alone)

  await expect(
    page.locator('[data-cta="closing"]').getByText(email, { exact: true }),
  ).toBeVisible()
})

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

import { expect, test, type Page } from '@playwright/test'

import { watchConsole } from './console'
import { projectSlugs } from './pages'

// The board's own motion (docs/design-system.md, Motion). Sizes are set here,
// so one run on a computer says it all.
test.skip(({ isMobile }) => isMobile, 'sets its own sizes')

const WIDTHS = [360, 390, 640, 768, 820, 912, 1023, 1024, 1440, 1920]

// Every screen that hangs in <main>: whose it is and how wide, not turned.
// Not the one just taken down on the hero: it no longer has the link.
const hung = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main [data-screen]')]
      .filter(
        (el) => el.offsetWidth > 0 && !el.closest('[data-state="leaving"]'),
      )
      .map((el) => ({
        slug: el
          .closest('[data-hangs]')
          ?.querySelector('a[href^="/proekti/"]')
          ?.getAttribute('href')
          ?.split('/')
          .pop(),
        w: el.offsetWidth,
      })),
  )

for (const width of WIDTHS) {
  test(`at ${width}px a screen lands no smaller than it left, clear of the words`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 })

    const largest = new Map<string, number>()
    const note = async () => {
      for (const { slug, w } of await hung(page)) {
        if (slug) largest.set(slug, Math.max(w, largest.get(slug) ?? 0))
      }
    }
    await page.goto('/')
    const pegs = page.locator('#hero-stage ~ [role="tablist"] [role="tab"]')
    for (let i = 0; i < (await pegs.count()); i++) {
      await pegs.nth(i).click()
      await expect(pegs.nth(i)).toHaveAttribute('aria-selected', 'true')
      await note()
    }
    for (const path of ['/za-men', '/en']) {
      await page.goto(path)
      await note()
    }

    for (const slug of projectSlugs) {
      await page.goto(`/proekti/${slug}`)
      const cover = await page.evaluate(() => {
        const screen = document.querySelector<HTMLElement>(
          'main header [data-screen]',
        )
        const plate = document.querySelector('main [data-plate]')
        if (!screen || !plate) return null
        const box = screen.getBoundingClientRect()
        const shadow = getComputedStyle(screen).boxShadow.match(/[\d.]+px/g)
        const [right, down] = (shadow ?? []).map(parseFloat)
        // The first line on the plate that stands under the screen.
        const range = document.createRange()
        const texts = document.createTreeWalker(plate, NodeFilter.SHOW_TEXT)
        let first = Infinity
        while (texts.nextNode()) {
          range.selectNodeContents(texts.currentNode)
          for (const line of range.getClientRects()) {
            if (line.right > box.left && line.left < box.right + right) {
              first = Math.min(first, line.top)
            }
          }
        }
        return { w: screen.offsetWidth, gap: first - box.bottom - down }
      })
      if (!cover) continue
      expect(cover.w, slug).toBeGreaterThanOrEqual(largest.get(slug) ?? 0)
      expect(cover.gap, slug).toBeGreaterThanOrEqual(24)
    }
  })
}

// Holds the next page change still, so it can be looked at at any moment.
async function holdFlight(page: Page) {
  await page.addInitScript(() => {
    const start = document.startViewTransition?.bind(document)
    if (!start) return
    document.startViewTransition = (update) => {
      const transition = start(update)
      void transition.ready.then(() =>
        setTimeout(() => {
          for (const a of document.getAnimations()) a.pause()
          document.documentElement.dataset.held = ''
        }),
      )
      return transition
    }
  })
}

const flightAt = (page: Page, slug: string, ms: number) =>
  page.evaluate(
    ([name, time]) => {
      for (const a of document.getAnimations()) a.currentTime = time
      const part = (kind: string) =>
        getComputedStyle(
          document.documentElement,
          `::view-transition-${kind}(${name})`,
        )
      const m = new DOMMatrix(part('group').transform)
      return {
        tilt: (Math.atan2(m.b, m.a) * 180) / Math.PI,
        w: parseFloat(part('group').width) * Math.hypot(m.a, m.b),
        old: Number(part('old').opacity),
        fresh: Number(part('new').opacity),
      }
    },
    [`cover-${slug}`, ms] as const,
  )

test('a pressed screen is straight in the air and hangs tilted again', async ({
  page,
}) => {
  await holdFlight(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const slug = 'pops-and-love'
  const item = page.locator(`#${slug}`)
  await item.scrollIntoViewIfNeeded()
  await item.getByRole('link', { name: /Повече/ }).click()
  await page.locator('html[data-held]').waitFor()

  const left = await flightAt(page, slug, 0)
  expect(Math.abs(left.tilt)).toBeGreaterThan(0.5)
  expect((await flightAt(page, slug, 200)).tilt).toBeCloseTo(0)
  const landed = await flightAt(page, slug, 419)
  expect(Math.abs(landed.tilt)).toBeGreaterThan(1)
  expect(landed.w).toBeGreaterThan(left.w)
})

// On a phone the board hangs a phone's screen and the page a window's, for
// client work and for an app.
for (const slug of ['pops-and-love', 'onova-za-kuhnyata']) {
  test(`${slug}: a phone's picture turns over into a window's and back`, async ({
    page,
  }) => {
    await holdFlight(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    const item = page.locator(`#${slug}`)
    await item.scrollIntoViewIfNeeded()
    await item.getByRole('link', { name: /Повече/ }).click()
    await page.locator('html[data-held]').waitFor()
    for (const ms of [0, 20, 40, 50, 60, 80, 120, 200, 400]) {
      const { old, fresh } = await flightAt(page, slug, ms)
      expect([old, fresh], `at ${ms}ms`).toEqual(ms < 52 ? [1, 0] : [0, 1])
    }
    const left = await flightAt(page, slug, 0)
    expect((await flightAt(page, slug, 200)).tilt).toBeCloseTo(0)
    expect((await flightAt(page, slug, 419)).w).toBeGreaterThan(left.w)

    // And home by a link: it drops onto its outline, the phone's side up.
    await page.evaluate(() => {
      for (const a of document.getAnimations()) a.finish()
      delete document.documentElement.dataset.held
    })
    await expect(page).toHaveURL(new RegExp(`/proekti/${slug}$`))
    await page
      .getByRole('navigation', { name: 'Трохи' })
      .getByRole('link', { name: 'Начало' })
      .click()
    await page.locator('html[data-held]').waitFor()
    const { old, fresh } = await flightAt(page, slug, 200)
    expect([old, fresh]).toEqual([0, 1])
    await page.evaluate(() => {
      for (const a of document.getAnimations()) a.finish()
    })
    await expect(item.locator('[data-screen]')).toBeInViewport()
  })
}

for (const [width, shown, hidden] of [
  [390, 'home-phone', 'home'],
  [1440, 'home', 'home-phone'],
] as const) {
  test(`at ${width}px only the picture that shows is fetched`, async ({
    page,
  }) => {
    const fetched: string[] = []
    page.on('request', (r) => fetched.push(r.url()))
    const of = (name: string) =>
      fetched.filter((url) => url.includes(`onova-za-kuhnyata.${name}.`))
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    // On the board, where it comes as you get near, and on the hero, where a
    // picked one is asked for ahead of time.
    await page.locator('#onova-za-kuhnyata').scrollIntoViewIfNeeded()
    const peg = page.getByRole('tab', { name: 'онова за кухнята' })
    await peg.click()
    await expect(peg).toHaveAttribute('aria-selected', 'true')
    await page.waitForLoadState('networkidle')
    await expect.poll(() => of(shown).length).toBeGreaterThan(0)
    expect(of(hidden)).toEqual([])
  })
}

test('a screen swings to rest after the mouse has left', async ({ page }) => {
  await page.goto('/')
  const stage = page.locator('#hero-stage')
  // Hydrated, and the opening is over.
  await expect(stage.locator('[data-play]')).toHaveCount(0)
  const swinging = () =>
    stage.evaluate((el) => {
      const nail = el.querySelector('[data-screen]')?.parentElement
      return nail?.getAnimations().length
    })
  await page.mouse.move(2, 300)
  expect(await swinging()).toBe(0)
  await stage.hover()
  expect(await swinging()).toBe(1)
  await page.mouse.move(2, 300)
  expect(await swinging()).toBe(1)
  await expect.poll(swinging).toBe(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await stage.hover()
  expect(await swinging()).toBe(0)
})

test('Back stands still and finds its place; so does reduced motion', async ({
  page,
}) => {
  const problems = watchConsole(page)
  await page.addInitScript(() => {
    const start = document.startViewTransition?.bind(document)
    if (!start) return
    document.startViewTransition = (update) => {
      const root = document.documentElement
      root.dataset.flights = String(Number(root.dataset.flights ?? 0) + 1)
      return start(update)
    }
  })
  const flights = () => page.locator('html').getAttribute('data-flights')
  await page.goto('/')
  const item = page.locator(`#${projectSlugs.at(-1)}`)
  await item.scrollIntoViewIfNeeded()
  const y = await page.evaluate(() => scrollY)
  await item.getByRole('link', { name: /Повече/ }).click()
  await expect(page).toHaveURL(/\/proekti\//)
  expect(await flights()).toBe('1')
  await page.goBack()
  await expect(item).toBeInViewport()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, -1)
  expect(await flights()).toBe('1')

  // Nothing is left playing for the next flight.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await item.getByRole('link', { name: /Повече/ }).click()
  await expect(page).toHaveURL(/\/proekti\//)
  await expect(page.locator('main header [data-screen]')).toBeVisible()
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().length))
    .toBe(0)
  expect(problems).toEqual([])
})

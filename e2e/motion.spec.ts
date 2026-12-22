import { expect, test, type Locator, type Page } from '@playwright/test'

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
        h: parseFloat(part('group').height) * Math.hypot(m.c, m.d),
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

// Which screens the browser photographs for the page change held by holdFlight.
const inFlight = (page: Page) =>
  page.evaluate(() => [
    ...new Set(
      document
        .getAnimations()
        .map((a) => a.effect)
        .filter((e) => e instanceof KeyframeEffect)
        .map((e) => /\((cover-[^)]+)\)/.exec(e.pseudoElement ?? '')?.[1])
        .filter(Boolean),
    ),
  ])

const picture = (page: Page, within: string) =>
  page
    .locator(within)
    .locator('[data-screen] img')
    .filter({ visible: true })
    .getAttribute('src')

// There and back by a link: one picture in the air, the same at both ends,
// that only grows on the way to its page and only shrinks on the way home.
// The other screens the two pages share stay on their nails.
for (const [width, slug] of [
  [390, 'pops-and-love'],
  [390, 'onova-za-smetkata'],
  [390, 'onova-za-kuhnyata'],
  [768, 'onova-za-kuhnyata'],
  [1440, 'onova-za-kuhnyata'],
] as const) {
  test(`at ${width}px ${slug} flies alone and is one picture all the way`, async ({
    page,
  }) => {
    await holdFlight(page)
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/')
    const item = page.locator(`#${slug}`)
    await item.scrollIntoViewIfNeeded()
    const onBoard = await picture(page, `#${slug}`)

    const heights = async () => {
      expect(await inFlight(page)).toEqual([`cover-${slug}`])
      const all: number[] = []
      for (let ms = 0; ms < 420; ms += 10) {
        all.push((await flightAt(page, slug, ms)).h)
      }
      return all
    }
    const land = () =>
      page.evaluate(() => {
        for (const a of document.getAnimations()) a.finish()
        delete document.documentElement.dataset.held
      })
    const steps = (all: number[]) => all.slice(1).map((h, i) => h - all[i])

    await item.getByRole('link', { name: /Повече/ }).click()
    await page.locator('html[data-held]').waitFor()
    const there = await heights()
    expect(Math.min(...steps(there))).toBeGreaterThan(-0.5)
    expect(there.at(-1)).toBeGreaterThan(there[0])
    await land()
    await expect(page).toHaveURL(new RegExp(`/proekti/${slug}$`))
    expect(await picture(page, 'main header')).toBe(onBoard)

    await page
      .getByRole('navigation', { name: 'Трохи' })
      .getByRole('link', { name: 'Начало' })
      .click()
    await page.locator('html[data-held]').waitFor()
    const back = await heights()
    expect(Math.max(...steps(back))).toBeLessThan(0.5)
    expect(back.at(-1)).toBeLessThan(back[0])
    await land()
    await expect(item.locator('[data-screen]')).toBeInViewport()
  })
}

// Played, not held: setting the time of an animation makes the browser read
// it again, which hides a picture that still has the size it left with.
for (const width of [360, 390, 430]) {
  test(`at ${width}px a screen has its new size from the start`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const start = document.startViewTransition?.bind(document)
      if (!start) return
      document.startViewTransition = (update) => {
        const transition = start(update)
        void transition.ready.then(() =>
          setTimeout(() => {
            const group = document
              .getAnimations()
              .map((a) => a.effect)
              .filter((e) => e instanceof KeyframeEffect)
              .map((e) => e.pseudoElement ?? '')
              .find((name) => name.startsWith('::view-transition-group(cover'))
            const root = document.documentElement
            root.dataset.midair = group && getComputedStyle(root, group).width
          }, 60),
        )
        return transition
      }
    })
    await page.setViewportSize({ width, height: 844 })
    for (const [from, to] of [
      ['onova-za-klientite', 'onova-za-smetkata'],
      ['a-el-key', 'pops-and-love'],
    ]) {
      await page.goto(`/proekti/${from}`)
      const item = page.locator(`#${to}`)
      await item.scrollIntoViewIfNeeded()
      await item.getByRole('link', { name: /Повече/ }).click()
      await page.locator('html[data-midair]').waitFor()
      const midair = await page.locator('html').getAttribute('data-midair')
      const cover = await page
        .locator('main header [data-screen]')
        .evaluate((el) => (el as HTMLElement).offsetWidth)
      expect(Math.abs(parseFloat(midair!) - cover), to).toBeLessThan(2)
    }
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

// The flight lasts under half a second, but nobody waits for it.
for (const width of [390, 1440]) {
  test(`at ${width}px a press or a scroll in mid-air is not lost`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 })
    const lift = async () => {
      await page.goto('/')
      const item = page.locator('#onova-za-smetkata')
      await item.scrollIntoViewIfNeeded()
      await item.getByRole('link', { name: /Повече/ }).click()
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .some(
            ({ effect: e }) =>
              e instanceof KeyframeEffect &&
              e.pseudoElement ===
                '::view-transition-group(cover-onova-za-smetkata)' &&
              e.getKeyframes().length > 2,
          ),
      )
    }
    const press = async (target: Locator) => {
      const box = (await target.boundingBox())!
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }

    await lift()
    await press(page.getByRole('banner').getByRole('link', { name: 'За мен' }))
    await expect(page).toHaveURL(/\/za-men$/)

    await lift()
    await press(page.locator('[data-drawer-tab]'))
    await expect(page.getByRole('dialog')).toBeVisible()

    await lift()
    const playing = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const count = () =>
            document
              .getAnimations()
              .filter(
                ({ effect: e, playState }) =>
                  playState === 'running' &&
                  e instanceof KeyframeEffect &&
                  e.pseudoElement?.startsWith('::view-transition'),
              ).length
          addEventListener('wheel', () => setTimeout(() => resolve(count())), {
            once: true,
          })
        }),
    )
    await page.mouse.wheel(0, 200)
    expect(await playing).toBe(0)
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

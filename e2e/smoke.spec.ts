import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type Response } from '@playwright/test'

import { langOf, projectPages, projectSlugs, publicPages } from './pages'

// Every public page, every project page included, from the registry.
const pages = publicPages

// WCAG 2.2 AA in both themes. The page follows the system's scheme; colours
// transition on a switch (#19), so motion is off and axe never reads a
// half-faded colour.
async function passesAxe(
  page: Page,
  path: string,
  ready?: () => Promise<void>,
) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto(path)
    await ready?.()
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(
      results.violations.map((v) => `${v.id}: ${v.help}`),
      `${path} in ${colorScheme}`,
    ).toEqual([])
  }
}

// Links and buttons with something else on top of them.
const coveredControls = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>(
      'main a[href], main button',
    )) {
      if (!el.checkVisibility({ visibilityProperty: true })) continue
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const hit = [...el.getClientRects()].some((r) => {
        const top = document.elementFromPoint(
          r.x + r.width / 2,
          r.y + r.height / 2,
        )
        return top !== null && el.contains(top)
      })
      if (!hit) out.push(el.innerText.trim() || el.outerHTML.slice(0, 120))
    }
    return out
  })

async function jsonLd(page: Page) {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>)
}

for (const path of pages) {
  test.describe(path, () => {
    // Shapes, screens and lists overlap on the board. Whatever lies on top must
    // never take the press from a link.
    test('every link and button can be pressed', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(path)
      const covered = await coveredControls(page)
      expect(covered).toEqual([])
    })

    test('has one h1, a canonical, an OG image and valid JSON-LD', async ({
      page,
    }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)

      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('html')).toHaveAttribute('lang', langOf(path))

      const canonical = await page
        .locator('link[rel="canonical"]')
        .getAttribute('href')
      // The home canonical is the bare origin; the others end in their path.
      expect(canonical).toMatch(
        path === '/' ? /^https:\/\/[^/]+\/?$/ : new RegExp(`${path}$`),
      )
      await expect(
        page.locator('meta[property="og:image"]').first(),
      ).toHaveAttribute('content', /opengraph-image/)

      const graphs = await jsonLd(page)
      expect(graphs.length).toBeGreaterThan(0)
    })

    test('passes axe (WCAG 2.2 AA), light and dark', async ({ page }) => {
      await passesAxe(page, path)
    })
  })
}

// Вход and the Акаунт: the only routes that load Clerk, never indexed.
for (const path of ['/vhod', '/akaunt']) {
  test.describe(path, () => {
    test('answers with one h1 and a noindex robots meta', async ({ page }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/,
      )
    })

    test('passes axe (WCAG 2.2 AA), light and dark', async ({ page }) => {
      // With a Clerk key, wait for Clerk itself, not for an idle network:
      // Clerk's bot check probes leave requests open, so the network never
      // goes idle. Signed-out /akaunt then moves on to /vhod.
      await passesAxe(page, path, async () => {
        if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) return
        await page.waitForFunction(
          () =>
            (window as { Clerk?: { loaded?: boolean } }).Clerk?.loaded === true,
        )
        await page.waitForURL('**/vhod**')
      })
    })
  })
}

// On a preview Vercel adds its toolbar's script; it is not ours to check.
const vercelToolbar = (url: string) =>
  Boolean(process.env.BASE_URL) && new URL(url).host === 'vercel.live'

test('the public pages are indexable and load no Clerk code', async ({
  page,
}) => {
  for (const path of pages) {
    const scripts: Promise<string>[] = []
    const onResponse = (response: Response) => {
      if (
        response.request().resourceType() === 'script' &&
        // A redirect has no body; the script it leads to comes on its own.
        !(response.status() >= 300 && response.status() < 400) &&
        !vercelToolbar(response.url())
      ) {
        scripts.push(
          response.text().then((body) => `${response.url()}\n${body}`),
        )
      }
    }
    page.on('response', onResponse)
    await page.goto(path, { waitUntil: 'networkidle' })
    page.off('response', onResponse)

    await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
    const bodies = await Promise.all(scripts)
    expect(bodies.length, path).toBeGreaterThan(0)
    for (const body of bodies) {
      expect(body, `${path}: ${body.split('\n')[0]}`).not.toMatch(/clerk/i)
    }
  }
})

// A shared project link shows that project's own card, not the site's: the
// file image in proekti/[slug] must win over the page's metadata.
test('a project page shares its own image', async ({ page, request }) => {
  const slug = projectSlugs[0]
  await page.goto(`/proekti/${slug}`)
  const og = page.locator('meta[property="og:image"]')
  const twitter = page.locator('meta[name="twitter:image"]')
  await expect(og).toHaveCount(1)
  await expect(twitter).toHaveCount(1)
  const ogUrl = await og.getAttribute('content')
  const twitterUrl = await twitter.getAttribute('content')
  for (const url of [ogUrl, twitterUrl]) {
    expect(url).toContain(`/proekti/${slug}/opengraph-image`)
  }

  // The meta holds the production origin; ask this server for the same path.
  const { pathname, search } = new URL(ogUrl ?? '')
  const image = await request.get(pathname + search)
  expect(image.status()).toBe(200)
  expect(image.headers()['content-type']).toBe('image/png')
})

// Painted on three lines, and still one phrase when read aloud or extracted.
test('the home heading reads as one phrase', async ({ page }) => {
  await page.goto('/')
  const h1 = page.locator('h1')
  await expect(h1).toHaveText('онова за малките и големите неща')
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'онова за малките и големите неща',
    }),
  ).toBeVisible()
})

test('every project on the home page links to its own page', async ({
  page,
}) => {
  await page.goto('/')
  const links = page.locator('main a[href^="/proekti/"]')
  const hrefs = await links.evaluateAll((all) =>
    all.map((a) => a.getAttribute('href')),
  )
  expect([...new Set(hrefs)].sort()).toEqual([...projectPages].sort())

  const first = links.first()
  const href = await first.getAttribute('href')
  await first.click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
  await expect(page.locator('h1')).toBeVisible()
})

test('unknown pages answer 404 in Bulgarian', async ({ page }) => {
  const response = await page.goto('/proekti/nyama-takav')
  expect(response?.status()).toBe(404)
  await expect(page.locator('h1')).toContainText(/няма|Няма/)
})

// За мен and /en are one page in two languages: each names both, so a search
// engine shows a reader theirs, and each leads to the other.
test('За мен and the English page are a pair', async ({ page }) => {
  const alternates = () =>
    page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((links) =>
        links.map((l) => [
          l.getAttribute('hreflang'),
          new URL((l as HTMLLinkElement).href).pathname,
        ]),
      )
  const pair = [
    ['bg', '/za-men'],
    ['en', '/en'],
  ]
  await page.goto('/za-men')
  expect(await alternates()).toEqual(pair)

  // Without a full page load the language of the document still changes, and
  // back again.
  const html = page.locator('html')
  await page.evaluate(() => Object.assign(window, { stayed: true }))
  await page.locator('main').getByRole('link', { name: 'In English' }).click()
  await expect(page).toHaveURL(/\/en$/)
  await expect(html).toHaveAttribute('lang', 'en')
  expect(await alternates()).toEqual(pair)
  await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveCount(
    1,
  )

  await page
    .locator('header')
    .getByRole('link', { name: 'На български' })
    .click()
  await expect(page).toHaveURL(/\/za-men$/)
  await expect(html).toHaveAttribute('lang', 'bg')
  expect(await page.evaluate(() => 'stayed' in window)).toBe(true)
})

// Both name me, so neither is the site's own card.
test('За мен and the English page have a share image of their own', async ({
  page,
  request,
}) => {
  for (const path of ['/za-men', '/en']) {
    await page.goto(path)
    const og = page.locator('meta[property="og:image"]')
    await expect(og, path).toHaveCount(1)
    const { pathname, search } = new URL(
      (await og.getAttribute('content')) ?? '',
    )
    expect(pathname).toContain(`${path}/opengraph-image`)
    const image = await request.get(pathname + search)
    expect(image.status()).toBe(200)
    expect(image.headers()['content-type']).toBe('image/png')
  }
})

// Not a WCAG rule, so passesAxe does not ask.
test('no heading level is skipped on За мен and the English page', async ({
  page,
}) => {
  for (const path of ['/za-men', '/en']) {
    await page.goto(path)
    const { violations } = await new AxeBuilder({ page })
      .withRules(['heading-order'])
      .analyze()
    expect(violations, path).toEqual([])
  }
})

// The page is static, so the browser's own date picks the words.
test('a legal change is announced, and then it is made', async ({ page }) => {
  const privacy = page.getByRole('complementary', {
    name: 'Промяна: Поверителността',
  })
  const processing = page.getByRole('complementary', {
    name: 'Промяна: Условията за обработване',
  })
  await page.clock.setFixedTime('2026-12-10T12:00:00Z')
  await page.goto('/vhod')
  await expect(privacy).toContainText(
    'Поверителността се променя от 16 декември 2026 г.',
  )
  await page.clock.setFixedTime('2026-12-22T12:00:00Z')
  await page.goto('/vhod')
  await expect(privacy).toContainText(
    'Поверителността е променена от 16 декември 2026 г.',
  )
  await expect(processing).toContainText('се променят от 16 януари 2027 г.')
  await page.clock.setFixedTime('2027-01-20T12:00:00Z')
  await page.goto('/vhod')
  await expect(processing).toContainText('са променени от 16 януари 2027 г.')
  await expect(privacy).toHaveCount(0)
})

// The rule stands outside the CSS module (HERE in legal-page.tsx).
test('the contents of a legal page mark the section you are in', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/poveritelnost')
  const links = page
    .getByRole('navigation', { name: 'Съдържание' })
    .getByRole('link')
  const marked = () =>
    links.evaluateAll((all) =>
      all
        .filter((a) => getComputedStyle(a).fontWeight === '800')
        .map((a) => a.textContent),
    )
  for (const n of [1, 4]) {
    const link = links.nth(n)
    await link.click()
    await expect.poll(marked).toEqual([await link.textContent()])
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the Акаунт says what it needs', async ({ page }) => {
    await page.goto('/akaunt')
    // By element: getByText looks past what is in a <noscript>.
    const line = page.locator('main noscript p')
    await expect(line).toBeVisible()
    await expect(line).toHaveText(/^Акаунтът работи с JavaScript\./)
    await expect(page.getByText('Зареждам Акаунта ти.')).toBeHidden()
  })
})

test('the English page is one step from every page', async ({ page }) => {
  for (const path of ['/', '/proekti', projectPages[0], '/usloviya', '/vhod']) {
    await page.goto(path)
    await expect(
      page.locator('footer').getByRole('link', { name: 'In English' }),
      path,
    ).toHaveAttribute('href', '/en')
  }
})

// On the English page only names are in Bulgarian, and they say so.
test('no Bulgarian on the English page goes unmarked', async ({ page }) => {
  await page.goto('/en')
  const unmarked = await page.evaluate(() => {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    )
    const found: string[] = []
    while (walker.nextNode()) {
      const { parentElement: el, textContent: text } = walker.currentNode
      if (!el || !text || el.closest('script, style')) continue
      if (
        /\p{Script=Cyrillic}/u.test(text) &&
        el.closest('[lang]')?.getAttribute('lang') !== 'bg'
      ) {
        found.push(text.trim())
      }
    }
    return found
  })
  expect(unmarked).toEqual([])
  // Nor in what the pictures say, the phone's ones too.
  const alts = await page
    .locator('main img')
    .evaluateAll((all) => all.map((img) => img.getAttribute('alt') ?? ''))
  expect(alts.length).toBeGreaterThan(0)
  expect(alts.filter((alt) => /\p{Script=Cyrillic}/u.test(alt))).toEqual([])
})

test('the skip link moves focus to the main content', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'keyboard only')
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Към съдържанието' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('the home page footer links every legal page', async ({ page }) => {
  await page.goto('/')
  const footer = page.locator('footer')
  await expect(
    footer.getByRole('link', { name: 'Поверителност' }),
  ).toHaveAttribute('href', '/poveritelnost')
  await expect(footer.getByRole('link', { name: 'Условия' })).toHaveAttribute(
    'href',
    '/usloviya',
  )
  await expect(
    footer.getByRole('link', { name: 'Обработване на данни' }),
  ).toHaveAttribute('href', '/obrabotvane-na-danni')
})

// The footer is the site map: every project the home page lists is there.
test('the footer links every project', async ({ page }) => {
  await page.goto('/')
  const inMain = await page
    .locator('main a[href^="/proekti/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const inFooter = await page
    .locator('footer a[href^="/proekti/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  expect([...inFooter].sort()).toEqual([...projectPages].sort())
  expect([...new Set(inMain)].sort()).toEqual([...inFooter].sort())
})

// 360px is the narrowest phone we design for, and at 320 everything still
// works. The header stays on one line with 44px targets, and nothing (the
// longest за-фраза included) runs off the side.
for (const width of [360, 320]) {
  test(`a ${width}px phone fits every page without sideways scroll`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 })
    for (const path of [...pages, '/vhod']) {
      await page.goto(path)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }

    // On the English page the bar has words of its own.
    for (const path of ['/vhod', '/en']) {
      await page.goto(path)
      const targets = await page
        // The link to the English page has no room here: it is in the footer.
        .getByRole('banner')
        .locator('a:visible')
        .evaluateAll((links) =>
          links.map((a) => a.getBoundingClientRect().toJSON() as DOMRect),
        )
      expect(targets, path).toHaveLength(4)
      for (const t of targets) {
        expect(t.height).toBeGreaterThanOrEqual(44)
        expect(t.width).toBeGreaterThanOrEqual(44)
        // One line: every target sits on the same row, inside the viewport.
        expect(t.top).toBe(targets[0].top)
        expect(t.right).toBeLessThanOrEqual(width)
      }
    }
  })
}

// A tablet has a composition of its own: projects share rows, and shapes run
// on behind the words beside them.
test('a tablet fits every page, and every link can be pressed', async ({
  page,
}) => {
  await page.setViewportSize({ width: 820, height: 1180 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of [...pages, '/vhod']) {
    await page.goto(path)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, path).toBeLessThanOrEqual(0)
    expect(await coveredControls(page), path).toEqual([])
  }

  // People touch here: 44px for the links that stand in lines of text.
  await page.goto('/')
  const small = await page.evaluate(() =>
    [...document.querySelectorAll('footer a, #prilozheniya p a')].flatMap(
      (link) => {
        link.scrollIntoView({ block: 'center' })
        const { left, right, top, bottom } = link.getBoundingClientRect()
        const [x, y] = [(left + right) / 2, (top + bottom) / 2]
        const hit = [
          [x - 21, y],
          [x + 21, y],
          [x, y - 21],
          [x, y + 21],
        ].every(([a, b]) => link.contains(document.elementFromPoint(a, b)))
        return hit ? [] : [link.textContent]
      },
    ),
  )
  expect(small).toEqual([])
})

// The stage takes its height from what stands beside it, and once came out
// empty: its screen was 0px wide on most tablets and in a low window.
test('the hero hangs its screen on a tablet and in a low window', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'sets its own sizes')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [width, height] of [
    [640, 960],
    [768, 1024],
    [820, 1180],
    [895, 1180],
    [912, 1368],
    [1280, 560],
  ]) {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const screen = await page.locator('#hero-stage [data-screen]').boundingBox()
    expect(screen?.width, `${width}`).toBeGreaterThan(130)
    if (width > height) continue
    // All of it on the first screen, with the start of the client work.
    expect(screen!.y + screen!.height, `${width}`).toBeLessThan(height)
    const work = await page.locator('#za-klienti li').first().boundingBox()
    expect(work?.y, `${width}`).toBeLessThan(height * 0.8)
  }
})

// The app drawer's tab lies on the bottom edge of every page.
test('the tab of the drawer covers nothing in the hero of a low window', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'sets its own sizes')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const [width, height] of [
    [1024, 768],
    [1180, 820],
    [1180, 750],
    [1280, 720],
    [1280, 600],
    [1280, 560],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    const clear = await page
      .locator('section[aria-labelledby="home-title"] a')
      .evaluateAll((links) =>
        links.map((link) => {
          const { left, right, top, bottom } = link.getBoundingClientRect()
          // Inside the rounded corners, which are not part of the link.
          return [left + 3, (left + right) / 2, right - 3].every((x) =>
            [top + 3, bottom - 3].every((y) =>
              link.contains(document.elementFromPoint(x, y)),
            ),
          )
        }),
      )
    expect(clear, `${width}x${height}`).toEqual([true, true, true])
  }
  // A phone on its side: what to do is on the first screen, over the tab.
  for (const [width, height] of [
    [640, 360],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    const action = await page
      .getByRole('main')
      .getByRole('link', { name: 'Искам сайт' })
      .first()
      .boundingBox()
    expect(action!.y + action!.height, `${width}`).toBeLessThan(height - 36)
  }
})

// Chrome's own setting for larger text, which the breakpoints follow.
test('large default text keeps every page inside a phone', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'sets its own sizes')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const chrome = await page.context().newCDPSession(page)
  for (const [width, standard] of [
    [360, 20],
    [390, 24],
    [390, 32],
  ]) {
    await chrome.send('Page.setFontSizes', { fontSizes: { standard } })
    await page.setViewportSize({ width, height: 844 })
    for (const path of ['/', '/proekti', '/en', '/proekti/pops-and-love']) {
      await page.goto(path)
      await page.addStyleTag({
        content: '* { content-visibility: visible !important }',
      })
      const { over, cut } = await page.evaluate(async () => {
        await document.fonts.ready
        // A word past the edge is cut, and the page is no wider for it.
        const cut: string[] = []
        const range = document.createRange()
        const texts = document.createTreeWalker(
          document.querySelector('main') as HTMLElement,
          NodeFilter.SHOW_TEXT,
        )
        while (texts.nextNode()) {
          const { currentNode: node } = texts
          if (!node.textContent?.trim()) continue
          if (node.parentElement?.closest('.sr-only, script')) continue
          range.selectNodeContents(node)
          if (range.getBoundingClientRect().right > innerWidth + 1) {
            cut.push(node.textContent.trim().slice(0, 40))
          }
        }
        return {
          over: document.documentElement.scrollWidth - innerWidth,
          cut,
        }
      })
      expect(over, `${path} at ${width} with ${standard}px`).toBe(0)
      expect(cut, `${path} at ${width} with ${standard}px`).toEqual([])
    }
    await page.goto('/')
    const heading = await page.locator('#za-klienti-title').boundingBox()
    const noun = await page.locator('#za-klienti li h3').first().boundingBox()
    expect(noun!.y, `${width} with ${standard}px`).toBeGreaterThanOrEqual(
      heading!.y + heading!.height,
    )
  }
})

// A shape may run behind words, a screen never: neither could be read.
test('no words lie on a screen, from a tablet to a small laptop', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'sets its own sizes')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const path of ['/', '/za-men', '/en', ...projectPages]) {
    await page.goto(path)
    await page.addStyleTag({
      content: '* { content-visibility: visible !important }',
    })
    // Loaded once and resized: the layout is all CSS.
    for (const width of [640, 768, 820, 912, 1023, 1024, 1100]) {
      await page.setViewportSize({ width, height: 1180 })
      const over = await page.evaluate(async () => {
        await document.fonts.ready
        const screens = [...document.querySelectorAll('main [data-screen]')]
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0)
        const out: string[] = []
        const range = document.createRange()
        const texts = document.createTreeWalker(
          document.querySelector('main') as HTMLElement,
          NodeFilter.SHOW_TEXT,
        )
        while (texts.nextNode()) {
          const { currentNode: node } = texts
          if (!node.textContent?.trim()) continue
          if (node.parentElement?.closest('.sr-only, script')) continue
          range.selectNodeContents(node)
          for (const t of range.getClientRects()) {
            // The box of a line is a little taller than its letters, and the
            // box around a crooked screen a little larger than the screen.
            const hit = screens.some(
              (s) =>
                t.left < s.right - 8 &&
                t.right > s.left + 8 &&
                t.top + 4 < s.bottom - 8 &&
                t.bottom - 4 > s.top + 8,
            )
            if (hit) out.push(node.textContent.trim().slice(0, 40))
          }
        }
        return out
      })
      expect(over, `${path} at ${width}px`).toEqual([])
    }
  }
})

// Text at twice its size (WCAG 1.4.4): the header takes more lines, and
// nothing in it leaves the screen.
test('the header keeps every link on a phone with text twice as big', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/', '/en']) {
    await page.goto(path)
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    const header = page.getByRole('banner')
    const links = header.locator('a:visible')
    const boxes = await links.evaluateAll((all) =>
      all.map((a) => {
        const { left, right } = a.getBoundingClientRect()
        return { left, right }
      }),
    )
    expect(boxes.length, path).toBeGreaterThanOrEqual(4)
    for (const { left, right } of boxes) {
      expect(left, path).toBeGreaterThanOrEqual(0)
      expect(right, path).toBeLessThanOrEqual(390)
    }
  }
})

test('no page grows wider than a phone with text twice as big', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of ['/', '/proekti', '/za-men', '/poveritelnost', '/vhod']) {
    await page.goto(path)
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )
    expect(width, path).toBeLessThanOrEqual(390)
  }
})

// The whole of a project on the board leads to its page, the picture first.
test('pressing the screen that hangs on the board opens its project', async ({
  page,
}) => {
  await page.goto('/')
  for (const slug of ['pops-and-love', 'a-el-key']) {
    const screen = page.locator(`li#${slug} [data-screen]`)
    await screen.scrollIntoViewIfNeeded()
    const box = (await screen.boundingBox())!
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page).toHaveURL(`/proekti/${slug}`)
    await page.goBack()
    await expect(page).toHaveURL('/')
  }
})

// The apps' redirectToSignIn writes Вход's query into the hash; Вход moves it
// to the query, so it names the project and sends you back.
test('Вход reads redirect_url from a hash query', async ({ page }) => {
  const back = encodeURIComponent('https://smetkata.onovaza.com/bills/x?step=3')
  await page.goto(`/vhod#/?redirect_url=${back}`)
  await expect(page).toHaveURL(`/vhod?redirect_url=${back}`)
  await expect(
    page.locator('main').getByText('за да продължиш към онова за сметката'),
  ).toBeVisible()
})

// Dates are compared as text: "2026-12-21" sorts like the day it is.
test('Какво ново is at most four recent lines, newest first', async ({
  page,
}) => {
  await page.goto('/proekti')
  const section = page.locator('section[aria-labelledby="kakvo-novo"]')
  // Gone when nothing is recent, which is as it should be.
  if ((await section.count()) === 0) return
  const dates = await section
    .locator('time:visible')
    .evaluateAll((all) => all.map((t) => t.getAttribute('datetime') ?? ''))
  expect(dates.length).toBeGreaterThan(0)
  expect(dates.length).toBeLessThanOrEqual(4)
  expect(dates).toEqual([...dates].sort().reverse())

  const links = section.getByRole('link', { name: /^Онова за / })
  await expect(links).toHaveCount(dates.length)
  const box = await links.first().boundingBox()
  expect(box?.height).toBeGreaterThanOrEqual(44)
  await links.first().click()
  await expect(page).toHaveURL(/\/proekti\/[\w-]+$/)
})

// A project's own page leads back to its place on the board, where its
// screen lands where you can see it.
test('the way back from a project ends at its place on the board', async ({
  page,
}) => {
  await page.goto('/proekti/onova-za-kuhnyata')
  await page
    .getByRole('navigation', { name: 'Трохи' })
    .getByRole('link', { name: 'Начало' })
    .click()
  await expect(page).toHaveURL(/\/#onova-za-kuhnyata$/)
  await expect(page.locator('#onova-za-kuhnyata')).toBeInViewport()
})

// A client's page ends by asking for your site, and so does the bar that
// follows a phone down the page. Works without a live link too.
test('a client page asks for a site, also from the sticky bar', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  // Илинденче is not live yet, so what it can do is still to come.
  for (const [slug, can] of [
    ['pops-and-love', 'Какво може сега'],
    ['ilindenche', 'Какво ще може'],
  ]) {
    await page.goto(`/proekti/${slug}`)
    for (const name of [
      'Задачата',
      'Какво направих',
      can,
      'Искаш нещо подобно?',
    ]) {
      await expect(page.getByRole('heading', { name, level: 2 })).toBeVisible()
    }
    const bar = page.locator('[data-sticky-cta]')
    await expect(bar).toBeHidden()
    await page.evaluate(() => window.scrollTo(0, 1200))
    await expect(bar.getByRole('link', { name: 'Искам сайт' })).toHaveAttribute(
      'href',
      /^mailto:/,
    )
    await expect(bar).toBeVisible()

    const ask = page.locator('[data-cta="closing"]')
    await ask.scrollIntoViewIfNeeded()
    await expect(ask.getByRole('link', { name: 'Искам сайт' })).toBeVisible()
    await expect(bar).toBeHidden()
  }
})

// You cannot install it from the phone in your hand, so the bar says so.
test('the sticky bar says when something is for a computer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const [slug, lines] of [
    ['dictum', 1],
    ['onova-za-smetkata', 0],
  ] as const) {
    await page.goto(`/proekti/${slug}`)
    await page.evaluate(() => window.scrollTo(0, 1200))
    const bar = page.locator('[data-sticky-cta]')
    await expect(bar).toBeVisible()
    await expect(
      bar.getByText('За компютъра').filter({ visible: true }),
    ).toHaveCount(lines)
  }
})

// On a phone the capture that hangs as the cover is not shown again below.
test('no screen shows twice on a project page', async ({ page }) => {
  const shown = (within: string) =>
    page
      .locator(within)
      .locator('img')
      .filter({ visible: true })
      .evaluateAll((all) => all.map((img) => img.getAttribute('alt')))
  await page.setViewportSize({ width: 390, height: 844 })
  for (const slug of projectSlugs) {
    await page.goto(`/proekti/${slug}`)
    const below = await shown('main section[aria-label="Екрани"]')
    expect(new Set(below).size, slug).toBe(below.length)
    for (const hung of await shown('main header')) {
      expect(below, slug).not.toContain(hung)
    }
  }

  // Where the window hangs, the capture keeps its place in the row.
  await page.goto('/proekti/spisak-za-kamping')
  const [hung] = await shown('main header')
  await page.setViewportSize({ width: 1440, height: 900 })
  expect(await shown('main header')).not.toContain(hung)
  expect(await shown('main section[aria-label="Екрани"]')).toContain(hung)
})

// The Индекс ends the same way, and tells search engines the order it shows.
test('the index asks for a site and lists projects in one order', async ({
  page,
}) => {
  await page.goto('/proekti')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', { name: 'Искам сайт' })).toHaveAttribute(
    'href',
    /^mailto:/,
  )
  const shown = await main
    .getByRole('link', { name: /^Повече/ })
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const graph = await main
    .locator('script[type="application/ld+json"]')
    .textContent()
  const told = JSON.parse(graph ?? '')['@graph'][0].mainEntity.itemListElement
  expect(
    told.map((item: { url: string }) => new URL(item.url).pathname),
  ).toEqual(shown)
})

// A desktop window nobody could read on a phone gives way to a phone's shot.
test('a phone sees phone screens of the furniture site', async ({ page }) => {
  const screens = page.getByRole('region', { name: 'Екрани' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/proekti/a-el-key')
  await expect(screens.getByRole('img')).toHaveCount(2)
  await expect(screens.getByRole('img', { name: /на телефон/ })).toHaveCount(2)
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(screens.getByRole('img')).toHaveCount(2)
  await expect(screens.getByRole('img', { name: /на телефон/ })).toHaveCount(0)
})

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page, type Response } from '@playwright/test'

const pages = [
  '/',
  '/proekti',
  '/proekti/onova-za-smetkata',
  '/proekti/onova-za-kuhnyata',
  '/za-men',
  '/poveritelnost',
  '/usloviya',
  '/obrabotvane-na-danni',
]

async function jsonLd(page: Page) {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents()
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>)
}

for (const path of pages) {
  test.describe(path, () => {
    test('has one h1, a canonical, an OG image and valid JSON-LD', async ({
      page,
    }) => {
      const response = await page.goto(path)
      expect(response?.status()).toBe(200)

      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('html')).toHaveAttribute('lang', 'bg')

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

    test('passes axe (WCAG 2.2 AA)', async ({ page }) => {
      await page.goto(path)
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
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

    test('passes axe (WCAG 2.2 AA)', async ({ page }) => {
      await page.goto(path)
      // With a Clerk key, wait for Clerk itself, not for an idle network:
      // Clerk's bot check probes leave requests open, so the network never
      // goes idle. Signed-out /akaunt then moves on to /vhod.
      if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
        await page.waitForFunction(
          () =>
            (window as { Clerk?: { loaded?: boolean } }).Clerk?.loaded === true,
        )
        await page.waitForURL('**/vhod**')
      }
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
    })
  })
}

test('the public pages are indexable and load no Clerk code', async ({
  page,
}) => {
  for (const path of pages) {
    const scripts: Promise<string>[] = []
    const onResponse = (response: Response) => {
      if (response.request().resourceType() === 'script') {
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
  const slug = 'onova-za-smetkata'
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

// The turning word is drawn by CSS, so the heading's text, read aloud or
// extracted, is one sensible phrase and not every за-фраза run together.
test('the home heading reads as one phrase', async ({ page }) => {
  await page.goto('/')
  const h1 = page.locator('h1')
  await expect(h1).toHaveText('онова за малките полезни неща')
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'онова за малките полезни неща',
    }),
  ).toBeVisible()
})

test('every project on the home page links to its own page', async ({
  page,
}) => {
  await page.goto('/')
  const links = page.locator('main a[href^="/proekti/"]')
  expect(await links.count()).toBeGreaterThanOrEqual(4)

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
  expect(inFooter.length).toBeGreaterThanOrEqual(4)
  expect([...new Set(inMain)].sort()).toEqual([...inFooter].sort())
})

// The narrowest phone we design for. The header stays on one line with
// 44px targets, and nothing (the longest за-фраза included) runs off the
// side.
test('a 360px phone fits every page without sideways scroll', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  for (const path of [...pages, '/vhod']) {
    await page.goto(path)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, path).toBeLessThanOrEqual(0)
  }

  const targets = await page
    .locator('header a')
    .evaluateAll((links) =>
      links.map((a) => a.getBoundingClientRect().toJSON() as DOMRect),
    )
  expect(targets).toHaveLength(4)
  for (const t of targets) {
    expect(t.height).toBeGreaterThanOrEqual(44)
    expect(t.width).toBeGreaterThanOrEqual(44)
    // One line: every target sits on the same row, inside the viewport.
    expect(t.top).toBe(targets[0].top)
    expect(t.right).toBeLessThanOrEqual(360)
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

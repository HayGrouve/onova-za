import { expect, test } from '@playwright/test'

import { securityHeaders } from '../next.config'
import { watchConsole } from './console'
import { deletionHooks } from './deletion-hooks'
import { origins } from './origins'
import { langOf, projectPages, publicPages } from './pages'

// Production, once a day. A failed run is the alert: GitHub emails the owner.
// What it should be comes from the code that is checked out: `main` in the
// daily run. After an Instant Rollback on Vercel the run can fail until `main`
// matches production again.

// For the checks without a browser. A healthy host answers in under a second,
// so a silent one should not take the 30 seconds a test may.
const timeout = 10_000

for (const origin of origins) {
  test(`${origin} answers 200`, async ({ request }) => {
    const response = await request.get(origin, { timeout })
    expect(response.status()).toBe(200)
  })
}

// Read from the HTML, without a browser: the pages are static, so what the
// server sends is what a visitor gets. A redirect is a failure too.
for (const path of publicPages) {
  test(`${path} is the page it should be`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0, timeout })
    expect(response.status()).toBe(200)
    // Scripts carry the page's data, which may quote a tag.
    const html = (await response.text()).replace(
      /<script\b[^>]*>[\s\S]*?<\/script>/g,
      '',
    )
    expect(html.match(/<html\b[^>]*\slang="([^"]*)"/)?.[1]).toBe(langOf(path))
    expect([...html.matchAll(/<h1[\s>]/g)]).toHaveLength(1)
    // Each page names its own address, so another page served here shows.
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]
    expect(canonical, 'canonical').toBeDefined()
    expect(new URL(canonical!).href).toBe(`https://onovaza.com${path}`)
  })
}

// What next.config.ts says is what a browser gets: a page, a project page,
// the two pages with Clerk and a static file. The policy depends on the
// environment; tests/uptime.test.ts checks this run expects production's.
for (const path of ['/', projectPages[0], '/vhod', '/akaunt', '/favicon.ico']) {
  test(`${path} sends the security headers`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0, timeout })
    expect(response.status()).toBe(200)
    const headers = response.headers()
    for (const { key, value } of securityHeaders) {
      expect(headers[key.toLowerCase()], key).toBe(value)
    }
  })
}

// Vercel's own address for production sends everyone to the domain, path and
// query kept (`productionHostRedirect` in next.config.ts).
for (const path of ['/', `${projectPages[0]}?c=1&d=2`]) {
  test(`onova-za.vercel.app${path} answers 308 to the domain`, async ({
    request,
  }) => {
    const response = await request.get(`https://onova-za.vercel.app${path}`, {
      maxRedirects: 0,
      timeout,
    })
    expect(response.status()).toBe(308)
    // Compared as a URL: a bare origin may come without its trailing slash.
    expect(new URL(response.headers().location).href).toBe(
      `https://onovaza.com${path}`,
    )
  })
}

// A request without Clerk's signature changes nothing: all four handlers
// (`convex/http.ts` in each repo) check it before they read or write a thing
// and answer 400. 503 means the signing secret is gone, 404 the route. A
// wrong secret or an endpoint removed at Clerk does not show here: for those,
// look at the failed deliveries on Clerk's Webhooks page now and then.
for (const [name, origin] of Object.entries(deletionHooks)) {
  test(`${name} still listens for deleted accounts`, async ({ request }) => {
    const response = await request.post(`${origin}/clerk/webhook`, {
      data: '{}',
      maxRedirects: 0,
      timeout,
    })
    expect(response.status()).toBe(400)
  })
}

// Вход loads Clerk and shows the sign-in form, with a clean console.
test('onovaza.com/vhod renders the sign-in form', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/vhod')
  await page.waitForFunction(
    () => (window as { Clerk?: { loaded?: boolean } }).Clerk?.loaded === true,
  )
  await expect(page.getByLabel('Имейл')).toBeEditable()
  await expect(
    page.getByRole('button', { name: 'Изпрати ми код' }),
  ).toBeEnabled()
  await expect(page.getByRole('button', { name: /Google/ })).toBeEnabled()
  expect(problems).toEqual([])
})

import { expect, test } from '@playwright/test'

import { contentSecurityPolicy, securityHeaders } from '../next.config'
import { watchConsole } from './console'
import { projectPages, publicPages } from './pages'

// The security headers from next.config.ts, on every kind of response, and
// a policy that lets every page load cleanly: no console errors, no CSP
// violations.

// On a preview (BASE_URL) Vercel adds its toolbar's hosts to the policy;
// compare without them.
const TOOLBAR =
  /^(https:\/\/(vercel\.live|vercel\.com|assets\.vercel\.com)|wss:\/\/[\w-]+\.pusher\.com)$/
const ours = (key: string, value: string | undefined) =>
  process.env.BASE_URL &&
  value &&
  key.toLowerCase() === 'content-security-policy'
    ? value
        .split('; ')
        .map((d) =>
          d
            .split(' ')
            .filter((source) => !TOOLBAR.test(source))
            .join(' '),
        )
        .join('; ')
    : value

for (const path of ['/', projectPages[0], '/vhod', '/akaunt']) {
  test(`${path} sends the security headers`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 })
    const headers = response.headers()
    for (const { key, value } of securityHeaders) {
      expect(ours(key, headers[key.toLowerCase()]), key).toBe(value)
    }
  })
}

test('a static file and a 404 send them too', async ({ request }) => {
  for (const path of ['/favicon.ico', '/nyama-takava-stranitsa']) {
    const response = await request.get(path)
    expect(
      ours(
        'content-security-policy',
        response.headers()['content-security-policy'],
      ),
      path,
    ).toBe(contentSecurityPolicy)
    expect(response.headers()['strict-transport-security'], path).toMatch(
      /^max-age=63072000; includeSubDomains; preload$/,
    )
  }
})

test('the policy keeps the page out of frames and plugins', () => {
  const directives = new Map(
    contentSecurityPolicy.split('; ').map((d) => {
      const [name, ...sources] = d.split(' ')
      return [name, sources] as const
    }),
  )
  expect(directives.get('frame-ancestors')).toEqual(["'none'"])
  expect(directives.get('object-src')).toEqual(["'none'"])
  expect(directives.get('base-uri')).toEqual(["'self'"])
  expect(directives.get('form-action')).toEqual(["'self'"])
  expect(directives.get('default-src')).toEqual(["'self'"])
  // Production builds never allow eval.
  expect(directives.get('script-src')).not.toContain("'unsafe-eval'")
  // Clerk's production Frontend API and its bot checks.
  expect(directives.get('script-src')).toContain('https://clerk.onovaza.com')
  expect(directives.get('connect-src')).toContain(
    'https://*.protect.clerk.com:*',
  )
  expect(directives.get('frame-src')).toContain(
    'https://challenges.cloudflare.com',
  )
})

// Chrome warns about a feature it does not know, in the header itself. This
// is not in watchConsole: the warning has no URL, so there a frame of
// Clerk's or of Vercel's toolbar would count as ours. Every route sends the
// same header, so one page is enough.
test('Chrome knows every feature in the permissions policy', async ({
  page,
}) => {
  const warnings: string[] = []
  page.on('console', (message) => {
    if (message.text().startsWith('Error with Permissions-Policy header')) {
      warnings.push(message.text())
    }
  })
  // Keeps the toolbar's frame off a preview (BASE_URL).
  await page.route('https://vercel.live/**', (route) => route.abort())
  await page.goto('/')
  expect(warnings).toEqual([])
})

// Chrome dropped the Topics API. An older Chromium, like the one in CI, may
// still know the feature and not warn about it.
test('the permissions policy leaves browsing-topics out', () => {
  const policy = securityHeaders.find(({ key }) => key === 'Permissions-Policy')
  expect(policy?.value).toContain('camera=()')
  expect(policy?.value).not.toContain('browsing-topics')
})

test('the public pages load with a clean console', async ({ page }) => {
  const problems = watchConsole(page)
  for (const path of publicPages) {
    await page.goto(path, { waitUntil: 'networkidle' })
    // Bring lazy images in.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForLoadState('networkidle')
  }
  expect(problems).toEqual([])
})

// With a Clerk key, wait for clerk-js: it loads from the Frontend API and
// runs its bot checks, the parts the policy has to allow.
for (const path of ['/vhod', '/akaunt']) {
  test(`${path} loads Clerk with a clean console`, async ({ page }) => {
    const problems = watchConsole(page)
    await page.goto(path)
    if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
      await page.waitForFunction(
        () =>
          (window as { Clerk?: { loaded?: boolean } }).Clerk?.loaded === true,
      )
      await page.waitForURL('**/vhod**')
    }
    await expect(page.locator('h1')).toHaveCount(1)
    // Clerk's checks keep requests open, so no networkidle; give them time.
    await page.waitForTimeout(2000)
    expect(problems).toEqual([])
  })
}

// The nav reaches Вход with a client-side navigation, so Clerk loads under
// the policy of the page you came from.
test('Вход from the nav loads Clerk with a clean console', async ({ page }) => {
  const problems = watchConsole(page)
  await page.goto('/za-men')
  await page.locator('header').getByRole('link', { name: /Вход/ }).click()
  await expect(page).toHaveURL(/\/vhod/)
  if (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    await page.waitForFunction(
      () => (window as { Clerk?: { loaded?: boolean } }).Clerk?.loaded === true,
    )
  }
  await page.waitForTimeout(2000)
  expect(problems).toEqual([])
})

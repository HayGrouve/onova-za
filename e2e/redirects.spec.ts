import { expect, test } from '@playwright/test'

import {
  hostedRedirects,
  movedRedirects,
  renamedRedirects,
} from '../next.config'

// Every redirect in next.config.ts answers 308 and keeps the path and query:
// onovaza.com/<name> for projects that moved to their subdomain (#29) or
// live on one without the Акаунт, and the old slugs of renamed project
// pages. The lists come from next.config.ts, so a cutover or a rename only
// adds an entry there.
for (const { source, destination } of [
  ...movedRedirects,
  ...hostedRedirects,
  ...renamedRedirects,
]) {
  test(`${source} answers 308 to ${destination}`, async ({
    request,
    baseURL,
  }) => {
    const path = source.replace('/:path*', '/a/b')
    const response = await request.get(`${path}?c=1&d=2`, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    // Compared as URLs: a bare origin comes back with its trailing slash, and
    // a page on this site comes back as a path.
    expect(new URL(response.headers().location, baseURL).href).toBe(
      new URL(`${destination.replace('/:path*', '/a/b')}?c=1&d=2`, baseURL)
        .href,
    )
  })
}

// The old address of a renamed project page ends on the new page.
for (const { source } of renamedRedirects.filter(
  (r) => !r.source.includes(':'),
)) {
  test(`${source} ends on its project page`, async ({ page }) => {
    const response = await page.goto(source)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveCount(1)
  })
}

// Vercel's address for production, and the hosts that must stay as they are.
// Only here, where the server takes any Host; Vercel routes by it.
test.describe('onova-za.vercel.app', () => {
  test.skip(Boolean(process.env.BASE_URL), 'needs a server that takes any Host')

  for (const [path, to] of [
    ['/', 'https://onovaza.com/'],
    [
      '/vhod?redirect_url=%2Fakaunt',
      'https://onovaza.com/vhod?redirect_url=%2Fakaunt',
    ],
    ['/proekti/onova-za-kafeto', 'https://onovaza.com/proekti/onova-za-kafeto'],
    ['/smetkata/a?b=1', 'https://smetkata.onovaza.com/a?b=1'],
  ]) {
    test(`${path} goes to ${to}`, async ({ request }) => {
      const response = await request.get(path, {
        maxRedirects: 0,
        headers: { host: 'onova-za.vercel.app' },
      })
      expect(response.status()).toBe(308)
      expect(new URL(response.headers().location).href).toBe(to)
    })
  }

  test('never leaves for another site', async ({ request }) => {
    for (const path of [
      '/.//example.com',
      '/..//example.com',
      '/x/..//example.com',
      '/%2e//example.com',
      '/%5Cexample.com',
      '/@example.com',
    ]) {
      const response = await request.get(path, {
        maxRedirects: 0,
        headers: { host: 'onova-za.vercel.app' },
      })
      const { location } = response.headers()
      if (!location) continue
      // A location without a host is read on the host that sent it.
      expect(
        new URL(location, 'https://onova-za.vercel.app').hostname,
        path,
      ).toMatch(/^(onovaza\.com|onova-za\.vercel\.app)$/)
    }
  })

  test('previews and the domain itself stay', async ({ request }) => {
    for (const host of [
      'onova-za-git-x-haygrouve.vercel.app',
      'onova-za-abc123-haygrouve.vercel.app',
      'onova-za.vercel.app.example.com',
      'onovaza.com',
    ]) {
      const response = await request.get('/vhod', {
        maxRedirects: 0,
        headers: { host },
      })
      expect(response.status(), host).toBe(200)
    }
  })
})

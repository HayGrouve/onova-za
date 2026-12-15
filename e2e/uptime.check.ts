import { expect, test } from '@playwright/test'

import { watchConsole } from './console'
import { deletionHooks } from './deletion-hooks'

// Production, once a day. A failed run is the alert: GitHub emails the owner.

// Clerk's Frontend API and every project subdomain answer 200.
const origins = [
  'https://onovaza.com',
  'https://clerk.onovaza.com',
  ...['smetkata', 'klientite', 'kuhnyata', 'kafeto', 'imotite', 'kampinga'].map(
    (name) => `https://${name}.onovaza.com`,
  ),
]

for (const origin of origins) {
  test(`${origin} answers 200`, async ({ request }) => {
    const response = await request.get(origin)
    expect(response.status()).toBe(200)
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

import { expect, test } from '@playwright/test'

import { watchConsole } from './console'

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

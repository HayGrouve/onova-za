import { expect, test, type Page } from '@playwright/test'

// Clerk's script can be blocked (an ad blocker, a dead network). Вход and
// the Акаунт then wait 10 seconds (CLERK_LOAD_TIMEOUT_MS in
// src/components/clerk-stuck.tsx) and say so, with a way on. Every request
// that leaves the site is blocked, which is all of Clerk; without a Clerk
// key nothing leaves anyway, so this runs keyless too.

// Opens `path` with Clerk blocked and the clock held. `before` runs once
// the page is there, while it still waits for Clerk.
async function blockClerk(
  page: Page,
  site: string,
  path: string,
  before?: () => Promise<void>,
) {
  await page.route(
    (url) => url.origin !== site,
    (route) => route.abort('blockedbyclient'),
  )
  await page.clock.install()
  await page.goto(path)
  await before?.()

  // Run the clock on until the hint shows, rather than wait 10 seconds:
  // the timer starts only once the page has hydrated.
  const alert = page.getByRole('alert').filter({ hasText: 'Не успях' })
  await expect(async () => {
    await page.clock.fastForward(10_000)
    await expect(alert).toBeVisible({ timeout: 250 })
  }).toPass({ timeout: 15_000 })
  return alert
}

for (const { path, what } of [
  { path: '/vhod', what: 'Входа' },
  { path: '/akaunt', what: 'Акаунта' },
]) {
  test(`${path} admits it when Clerk never loads`, async ({
    page,
    baseURL,
  }) => {
    const site = new URL(baseURL ?? '').origin
    // On Вход you may already be in the email field when the form goes.
    const email = page.getByLabel('Имейл')
    const alert = await blockClerk(page, site, path, async () => {
      if (path === '/vhod') await email.focus()
    })

    await expect(alert).toContainText(`Не успях да заредя ${what}.`)
    await expect(alert).toContainText('Провери връзката си.')
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    // Вход's form needs Clerk, so it makes way for the hint.
    if (path === '/vhod') await expect(email).toHaveCount(0)

    // Focus was in the form, or on the page: it goes to the way on.
    const main = page.locator('main')
    const retry = main.getByRole('button', { name: 'Опитай пак' })
    await expect(retry).toBeVisible()
    await expect(retry).toBeFocused()

    const home = main.getByRole('link', { name: 'Към началото' })
    await expect(home).toHaveAttribute('href', '/')
    await home.click()
    await expect(page).toHaveURL(`${site}/`)
    await expect(page.locator('h1')).toHaveText(
      'онова за малките и големите неща',
    )
  })
}

test('the hint leaves focus alone when it is outside the form', async ({
  page,
  baseURL,
}) => {
  const site = new URL(baseURL ?? '').origin
  const skip = page.getByRole('link').first()
  await blockClerk(page, site, '/vhod', () => skip.focus())

  await expect(page.getByRole('button', { name: 'Опитай пак' })).toBeVisible()
  await expect(skip).toBeFocused()
})

import { expect, test } from '@playwright/test'

// Clerk's script can be blocked (an ad blocker, a dead network). Вход and
// the Акаунт then wait 10 seconds (CLERK_LOAD_TIMEOUT_MS in
// src/components/clerk-stuck.tsx) and say so, with a way on. Every request
// that leaves the site is blocked, which is all of Clerk; without a Clerk
// key nothing leaves anyway, so this runs keyless too.
for (const { path, what } of [
  { path: '/vhod', what: 'Входа' },
  { path: '/akaunt', what: 'Акаунта' },
]) {
  test(`${path} admits it when Clerk never loads`, async ({
    page,
    baseURL,
  }) => {
    const site = new URL(baseURL ?? '').origin
    await page.route(
      (url) => url.origin !== site,
      (route) => route.abort('blockedbyclient'),
    )
    await page.clock.install()
    await page.goto(path)

    // Run the clock on until the hint shows, rather than wait 10 seconds:
    // the timer starts only once the page has hydrated.
    const alert = page.getByRole('alert').filter({ hasText: 'Не успях' })
    await expect(async () => {
      await page.clock.fastForward(10_000)
      await expect(alert).toBeVisible({ timeout: 250 })
    }).toPass({ timeout: 15_000 })

    await expect(alert).toContainText(`Не успях да заредя ${what}.`)
    await expect(alert).toContainText('Провери връзката си.')
    await expect(page).toHaveURL(new RegExp(`${path}$`))
    // The form needs Clerk, so it makes way for the hint.
    await expect(page.getByLabel('Имейл')).toHaveCount(0)

    const main = page.locator('main')
    await expect(main.getByRole('button', { name: 'Опитай пак' })).toBeVisible()
    const home = main.getByRole('link', { name: 'Към началото' })
    await expect(home).toHaveAttribute('href', '/')
    await home.click()
    await expect(page).toHaveURL(`${site}/`)
    await expect(page.locator('h1')).toHaveText('онова за малките полезни неща')
  })
}

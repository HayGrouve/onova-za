import AxeBuilder from '@axe-core/playwright'
import {
  clerk,
  clerkSetup,
  setupClerkTestingToken,
} from '@clerk/testing/playwright'
import { expect, test, type Page, type Route } from '@playwright/test'

// Вход against the Clerk dev instance. `+clerk_test` emails get no real
// mail and always take the code 424242. Every user made here is deleted.

const secretKey = process.env.CLERK_SECRET_KEY
const CODE = '424242'
// How Вход names the project it returns you to.
const NAMED = /за да продължиш към/

test.skip(!secretKey, 'CLERK_SECRET_KEY is not set')

const created = new Set<string>()

const newEmail = () =>
  `vhod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}+clerk_test@example.com`

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`https://api.clerk.com/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
  })
  if (!response.ok) {
    throw new Error(`${init.method ?? 'GET'} ${path}: ${response.status}`)
  }
  return (await response.json()) as T
}

const usersWith = (email: string) =>
  api<{ id: string }[]>(`/users?email_address=${encodeURIComponent(email)}`)

async function createUser(email: string) {
  created.add(email)
  await api('/users', {
    method: 'POST',
    body: JSON.stringify({ email_address: [email] }),
  })
}

test.beforeAll(async () => {
  // The setup project's token lives in its own worker; fetch one here when
  // this worker has none.
  if (!process.env.CLERK_TESTING_TOKEN) await clerkSetup({ dotenv: false })
})

test.beforeEach(async ({ page }) => {
  await setupClerkTestingToken({ page })
})

test.afterAll(async () => {
  for (const email of created) {
    for (const user of await usersWith(email)) {
      await api(`/users/${user.id}`, { method: 'DELETE' })
    }
  }
})

async function open(page: Page, path: string) {
  await page.goto(path)
  await clerk.loaded({ page })
}

async function sendCode(page: Page, email: string) {
  await page.getByLabel('Имейл').fill(email)
  await page.getByRole('button', { name: 'Изпрати ми код' }).click()
  await expect(page.getByLabel('Код')).toBeFocused()
}

async function enterCode(page: Page, code: string) {
  await page.getByLabel('Код').fill(code)
  await page.getByRole('button', { name: 'Влез' }).click()
}

test('a new email creates an Акаунт and lands on /akaunt', async ({ page }) => {
  const email = newEmail()
  created.add(email)
  expect(await usersWith(email)).toHaveLength(0)

  await open(page, '/vhod')
  // Nowhere to return to, so Вход names no project.
  await expect(page.getByText(NAMED)).toHaveCount(0)
  await sendCode(page, email)
  await expect(page.getByText(email)).toBeVisible()
  await expect(page.getByText(/Писмото е на английски/)).toBeVisible()
  await enterCode(page, CODE)

  await expect(page).toHaveURL(/\/akaunt$/)
  expect(await usersWith(email)).toHaveLength(1)
})

test('an existing email signs in and returns to redirect_url', async ({
  page,
}) => {
  const email = newEmail()
  await createUser(email)

  await open(page, '/vhod?redirect_url=%2Fproekti%3Fx%3D1')
  await sendCode(page, email)
  await enterCode(page, CODE)

  await expect(page).toHaveURL(/\/proekti\?x=1$/)
  expect(await usersWith(email)).toHaveLength(1)

  // Signed in already: Вход sends you straight on, no form.
  await page.goto('/vhod?redirect_url=%2Fza-men')
  await expect(page).toHaveURL(/\/za-men$/)
})

test('a wrong code shows an error and keeps you on Вход', async ({ page }) => {
  const email = newEmail()
  await createUser(email)

  await open(page, '/vhod')
  await sendCode(page, email)

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])

  // An empty or short code is answered on the page, and focus goes back to
  // the field every time, the button's press included.
  const alert = page.locator('main').getByRole('alert')
  await page.getByRole('button', { name: 'Влез' }).click()
  await expect(alert).toHaveText('Напиши кода от писмото.')
  await expect(page.getByLabel('Код')).toBeFocused()

  await enterCode(page, '123')
  await expect(alert).toHaveText(/6 цифри/)
  await expect(page.getByLabel('Код')).toBeFocused()

  await enterCode(page, '000000')
  await expect(alert).toHaveText(/Кодът не е верен/)
  await expect(page.getByLabel('Код')).toHaveAttribute('aria-invalid', 'true')
  // The button was disabled while Clerk answered; focus is not lost.
  await expect(page.getByLabel('Код')).toBeFocused()
  await expect(page).toHaveURL(/\/vhod$/)

  // The right code still works afterwards.
  await enterCode(page, CODE)
  await expect(page).toHaveURL(/\/akaunt$/)
})

test('a redirect_url to a foreign origin falls back to /akaunt', async ({
  page,
}) => {
  const email = newEmail()
  await createUser(email)

  await open(
    page,
    `/vhod?redirect_url=${encodeURIComponent('https://evil.example/x')}`,
  )
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Кой си?')
  await expect(page.getByText(NAMED)).toHaveCount(0)
  await sendCode(page, email)
  await enterCode(page, CODE)

  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/akaunt$/)
})

test('Друг имейл goes back to the email field', async ({ page }) => {
  const email = newEmail()
  created.add(email)

  await open(page, '/vhod')
  await sendCode(page, email)
  await page.getByRole('button', { name: 'Друг имейл' }).click()
  await expect(page.getByLabel('Имейл')).toHaveValue(email)
  await expect(page.getByLabel('Имейл')).toBeFocused()
  await expect(
    page.getByRole('button', { name: 'Изпрати ми код' }),
  ).toBeVisible()
})

test('an empty email is answered on the page, in our words', async ({
  page,
}) => {
  await open(page, '/vhod')
  const field = page.getByLabel('Имейл')
  const alert = page.locator('main').getByRole('alert')

  // With Enter in the field, and with the button.
  await field.press('Enter')
  await expect(alert).toHaveText('Напиши имейла си.')
  await expect(field).toHaveAttribute('aria-invalid', 'true')
  await expect(field).toHaveAttribute('aria-describedby', /vhod-error/)

  await page.getByRole('button', { name: 'Изпрати ми код' }).click()
  await expect(alert).toHaveText('Напиши имейла си.')
  await expect(field).toBeFocused()
  await expect(
    page.getByRole('button', { name: 'Изпрати ми код' }),
  ).toBeEnabled()

  // A wrong address goes to Clerk, and the answer brings focus back too.
  await field.fill('не-е-имейл')
  await page.getByRole('button', { name: 'Изпрати ми код' }).click()
  await expect(alert).not.toHaveText('Напиши имейла си.')
  await expect(alert).not.toBeEmpty()
  await expect(field).toBeFocused()
})

test('Вход stays out of the history once you are in', async ({ page }) => {
  const email = newEmail()
  await createUser(email)

  await page.goto('/za-men')
  await open(page, '/vhod?redirect_url=%2Fproekti')
  await sendCode(page, email)
  await enterCode(page, CODE)
  await expect(page).toHaveURL(/\/proekti$/)

  // Back goes to the page before Вход, not to a form you are done with.
  await page.goBack()
  await expect(page).toHaveURL(/\/za-men$/)

  // The address Google returns to, opened again: straight on.
  await page.goto('/vhod?redirect_url=%2Fproekti&google=1')
  await expect(page).toHaveURL(/\/proekti$/)
})

// What Clerk holds about a sign-in with Google that ended with `code`.
const googleError = (code: string) => ({
  object: 'sign_in_attempt',
  id: 'sia_google',
  status: 'needs_identifier',
  first_factor_verification: {
    status: 'unverified',
    strategy: 'oauth_google',
    error: { code, message: code, long_message: code },
  },
})

// Google itself is out of reach here, so only Clerk's answer is ours.
for (const { name, code, text } of [
  {
    name: 'a cancelled Google sign-in',
    code: 'oauth_access_denied',
    text: /^Отказа достъпа в Google/,
  },
  {
    name: 'a Google error we have no words for',
    code: 'something_new',
    text: /^Не успях да те вкарам с Google/,
  },
]) {
  test(`${name} brings you back to the form`, async ({ page }) => {
    await page.route(/\/v1\/client(\?|$)/, async (route: Route) => {
      const answer = await route.fetch()
      const body = await answer.json()
      body.response = { ...body.response, sign_in: googleError(code) }
      await route.fulfill({ response: answer, json: body })
    })

    await page.goto('/vhod?redirect_url=%2Fproekti&google=1')
    await expect(page.locator('main').getByRole('alert')).toHaveText(text)
    const google = page.getByRole('button', { name: 'Продължи с Google' })
    await expect(google).toBeFocused()
    await expect(page).toHaveURL(/\/vhod\?redirect_url=%2Fproekti$/)
  })
}

test('Google opens after a code was already sent', async ({ page }) => {
  const email = newEmail()
  await createUser(email)

  await open(page, '/vhod')
  await sendCode(page, email)
  await page.getByRole('button', { name: 'Друг имейл' }).click()

  // Clerk is asked for a new sign-in with Google; its answer is ours, so the
  // test never leaves for Google.
  let asked = 0
  await page.route(/\/v1\/client\/sign_ins(\?|$)/, (route) => {
    if (!route.request().postData()?.includes('oauth_google')) {
      return route.fallback()
    }
    asked++
    return route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({
        errors: [{ code: 'something_new', message: 'x', long_message: 'x' }],
      }),
    })
  })
  const google = page.getByRole('button', { name: 'Продължи с Google' })
  await google.click()
  await expect(page.locator('main').getByRole('alert')).toHaveText(
    /^Не успях да те вкарам с Google/,
  )
  await expect(google).toBeFocused()
  expect(asked).toBe(1)
})

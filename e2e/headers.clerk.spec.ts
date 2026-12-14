import { clerk, clerkSetup } from '@clerk/testing/playwright'
import { expect, test } from '@playwright/test'

import {
  createUser,
  deleteUser,
  primaryEmail,
  type ClerkUser,
} from './clerk-users'
import { watchConsole } from './console'

// Signed in, /akaunt talks to Clerk the most: session, profile, avatars.
// Every tab opens under the Content Security Policy with a clean console.
test.skip(!process.env.CLERK_SECRET_KEY, 'needs CLERK_SECRET_KEY')

let user: ClerkUser

test.beforeAll(async () => {
  if (!process.env.CLERK_TESTING_TOKEN) await clerkSetup({ dotenv: false })
})

test.afterEach(async () => {
  if (user) await deleteUser(user.id)
})

test('signed in, every /akaunt tab loads with a clean console', async ({
  page,
}) => {
  user = await createUser('csp')
  const problems = watchConsole(page)
  await page.goto('/vhod')
  await clerk.signIn({ page, emailAddress: primaryEmail(user) })
  await page.goto('/akaunt')
  const tabs = page.getByRole('tab')
  await expect(tabs.first()).toBeVisible()
  for (const name of await tabs.allTextContents()) {
    await page.getByRole('tab', { name }).click()
    await expect(page.getByRole('tabpanel')).toBeVisible()
  }
  await page.waitForTimeout(2000)
  expect(problems).toEqual([])
})

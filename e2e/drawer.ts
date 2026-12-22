import { expect, type Page } from '@playwright/test'

// What the two drawer specs share: app-drawer.spec.ts (the sheet itself) and
// app-drawer-launcher.spec.ts (pins, the last opened, the keyboard, news).

export const trigger = (page: Page) =>
  page.locator('button[aria-haspopup="dialog"]')
export const drawer = (page: Page) => page.getByRole('dialog')

// The sheet has stopped moving: risen, or eased back after a short drag,
// with every icon arrived on it. Asked again until nothing is left: an icon
// that slides out from under a still pointer drops its transition for a new
// one, and a dropped one never finishes.
export const atRest = (page: Page) =>
  drawer(page).evaluate(async (el) => {
    for (;;) {
      const moving = el
        .getAnimations({ subtree: true })
        .filter((a) => a.playState !== 'finished')
      if (moving.length === 0) return
      await Promise.allSettled(moving.map((a) => a.finished))
    }
  })

export async function openDrawer(page: Page) {
  await page.goto('/')
  await trigger(page).click()
  await expect(drawer(page)).toBeVisible()
  await atRest(page)
}

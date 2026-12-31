import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { atRest, drawer, openDrawer, trigger } from './drawer'
import { projectSlugs } from './pages'

// The app drawer: the tab on the bottom edge of every page and the sheet of
// every project it pulls up. Installed, the hub starts in it (/?drawer=1 is
// the manifest's start_url).

// The one way out: the X in the header, or the launcher's at its foot.
const wayOut = (page: Page) =>
  drawer(page).getByRole('button', { name: /^(Затвори|Към сайта)$/ })

// A point on the grid of icons, inside the first one.
async function onGrid(page: Page) {
  const box = await drawer(page).getByRole('link').first().boundingBox()
  if (!box) throw new Error('no icon')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('the tab opens the drawer with both groups and every project', async ({
  page,
}) => {
  await page.goto('/')
  await expect(drawer(page)).toBeHidden()
  await expect(trigger(page)).toHaveAccessibleName('Приложения')
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false')

  await trigger(page).click()
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await expect(sheet).toHaveAccessibleName('Приложенията на онова за')
  // The open drawer stands where the tab was.
  await expect(trigger(page)).toBeHidden()

  await expect(sheet.getByRole('heading', { level: 3 })).toHaveText([
    'Мои',
    'За клиенти',
  ])
  await expect(sheet.getByRole('link')).toHaveCount(projectSlugs.length)
  // One way out, and on the site it is the X: "Към сайта" is the launcher's.
  await expect(wayOut(page)).toHaveCount(1)
  await expect(wayOut(page)).toHaveAccessibleName('Затвори')
  // The only other button is the way into Подреди.
  await expect(sheet.getByRole('button')).toHaveCount(2)
  await expect(sheet.getByRole('button', { name: 'Подреди' })).toBeVisible()
})

test('a live project opens where it lives, in a new tab', async ({ page }) => {
  await openDrawer(page)
  const link = drawer(page).getByRole('link', {
    name: 'Отвори онова за сметката',
  })
  await expect(link).toHaveAttribute('href', 'https://smetkata.onovaza.com')
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
  await expect(link).toHaveText('сметката')
})

test('the project you point at finishes the phrase in the header', async ({
  page,
  isMobile,
}) => {
  await openDrawer(page)
  const sheet = drawer(page)
  // For the eye only: the blank after "онова за".
  const blank = sheet.locator('[aria-hidden="true"]:has(+ input)')
  await expect(blank).toHaveText('')
  await expect(sheet).not.toHaveAttribute('data-pointed')

  // The keyboard points with its focus. Before the projects come the field,
  // the way out and Подреди.
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab')
  const first = sheet.getByRole('link').first()
  await expect(first).toBeFocused()
  await expect(blank).toHaveText(await first.innerText())
  await expect(first).toHaveAttribute('data-pointed', '')
  // The title is still the whole name of the dialog, and no more.
  await expect(sheet).toHaveAccessibleName('Приложенията на онова за')

  // A mouse points by being over a project, and stops when it leaves.
  if (isMobile) return
  const kitchen = sheet.getByRole('link', { name: 'Отвори онова за кухнята' })
  await kitchen.hover()
  await expect(blank).toHaveText('кухнята')
  await expect(kitchen).toHaveAttribute('data-pointed', '')
  await expect(first).not.toHaveAttribute('data-pointed')
  await sheet.getByRole('heading', { level: 3 }).first().hover()
  await expect(kitchen).not.toHaveAttribute('data-pointed')
})

test('a finger gets no header, only the icons and a way out', async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, 'touch only')
  await openDrawer(page)
  const sheet = drawer(page)
  const mark = sheet.getByRole('heading', { level: 2 })
  const height = async () => (await mark.locator('..').boundingBox())?.height
  expect(await height()).toBeLessThanOrEqual(1)
  // The words still name the dialog.
  await expect(sheet).toHaveAccessibleName('Приложенията на онова за')

  // The X stands on the line of the first group's name, a full touch.
  const top = (await sheet.boundingBox())?.y ?? 0
  const out = await wayOut(page).boundingBox()
  const name = await sheet
    .getByRole('heading', { level: 3 })
    .first()
    .boundingBox()
  if (!out || !name) throw new Error('nothing to measure')
  expect(out.width).toBeGreaterThanOrEqual(44)
  expect(out.height).toBeGreaterThanOrEqual(44)
  expect(out.y).toBeLessThan(name.y)
  expect(out.y + out.height).toBeGreaterThan(name.y + name.height)
  expect(name.y - top).toBeLessThan(48)

  // Keys on a tablet still search, and what they type is seen.
  await page.keyboard.type('kuh')
  await expect(sheet.getByRole('textbox')).toBeFocused()
  expect(await height()).toBeGreaterThan(24)
  await page.keyboard.press('Escape')

  await wayOut(page).tap()
  await expect(sheet).toBeHidden()
})

test('a long за-фраза is fitted to the header, never cut', async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, 'the header is for a mouse')
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/?drawer=1')
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await atRest(page)
  // Measured first: the others step back from the one you point at.
  const icon = await sheet
    .locator('li:nth-child(4) [data-project-icon]')
    .first()
    .boundingBox()
  await sheet
    .getByRole('link', { name: /Повече за онова за детската градина/ })
    .focus()
  const noun = sheet.locator('[aria-hidden="true"] > [data-accent]')
  await expect(noun).toHaveText('детската градина')
  await atRest(page)
  // It ends where the blank and the last icon of a row do.
  const right = (await noun.boundingBox()) ?? { x: 0, width: 999 }
  expect(right.x + right.width).toBeLessThanOrEqual(
    (icon?.x ?? 0) + (icon?.width ?? 0) + 1,
  )
})

test('Tab goes through every project and back', async ({ page }) => {
  await openDrawer(page)
  const links = drawer(page).getByRole('link')
  // What stands before the first project: Подреди, or for a finger the X
  // beside it.
  const before = drawer(page).getByRole('button').last()
  await before.focus()
  // At a person's pace: what a blur leaves behind has the time to go.
  const press = async (key: string) => {
    await page.keyboard.press(key)
    await page.waitForTimeout(90)
  }
  for (let i = 0; i < projectSlugs.length; i++) {
    await press('Tab')
    await expect(links.nth(i)).toBeFocused()
    await expect(links.nth(i)).toHaveAttribute('data-pointed', '')
  }
  for (let i = projectSlugs.length - 2; i >= 0; i--) {
    await press('Shift+Tab')
    await expect(links.nth(i)).toBeFocused()
  }
  await press('Shift+Tab')
  await expect(before).toBeFocused()
  // Nothing is pointed at any more, and the focus stays where it is.
  await expect(drawer(page).locator('[data-pointed]')).toHaveCount(0)
})

test('what you type stands on the line, beside "онова за"', async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, 'the header is for a mouse')
  await openDrawer(page)
  const field = drawer(page).getByRole('textbox')
  // Where the letters of the title and of the field stand, and the rule.
  const measure = () =>
    drawer(page).evaluate((el) => {
      const baseline = (at: Element) => {
        const mark = document.createElement('span')
        mark.style.cssText = 'display:inline-block;width:0;height:0'
        at.append(mark)
        const y = mark.getBoundingClientRect().bottom
        mark.remove()
        return y
      }
      const input = el.querySelector('input')!
      const box = input.getBoundingClientRect()
      // An input has no inside to measure: the same line in a block of its
      // font and height stands where its text does.
      const line = input.parentElement!
      const twin = document.createElement('div')
      twin.style.cssText = `position:absolute;top:0;font:${getComputedStyle(input).font};line-height:${box.height}px`
      twin.textContent = 'о'
      line.append(twin)
      const typed = baseline(twin) - twin.getBoundingClientRect().top + box.top
      twin.remove()
      const rule = getComputedStyle(line, '::after')
      return {
        title: baseline(el.querySelector('h2')!),
        typed,
        height: line.getBoundingClientRect().height,
        rule:
          line.getBoundingClientRect().bottom -
          Number.parseFloat(rule.bottom) -
          Number.parseFloat(rule.height),
      }
    })
  const empty = await measure()
  await page.keyboard.press('ArrowDown')
  await expect(drawer(page).locator('[data-pointed]')).toHaveCount(1)
  const pointed = await measure()
  await field.focus()
  await page.keyboard.type('smet')
  await expect(field).toHaveValue('smet')
  const typed = await measure()
  for (const now of [empty, pointed, typed]) {
    expect(Math.abs(now.typed - now.title)).toBeLessThanOrEqual(1)
    // The rule is under the letters, never through them.
    expect(now.rule).toBeGreaterThan(now.typed + 2)
    expect(now.height).toBe(empty.height)
  }
})

test('Back closes the drawer and stays on the page', async ({ page }) => {
  await page.goto('/')
  await page.locator('header').getByRole('link', { name: 'Проекти' }).click()
  await expect(page).toHaveURL(/\/proekti$/)
  await trigger(page).click()
  await expect(drawer(page)).toBeVisible()
  await atRest(page)

  // Подреди steps back first, as it does for Escape.
  await drawer(page).getByRole('button', { name: 'Подреди' }).click()
  await expect(
    drawer(page).getByRole('button', { name: 'Готово' }),
  ).toBeVisible()
  const back = () => page.evaluate(() => window.history.back())
  await back()
  await expect(
    drawer(page).getByRole('button', { name: 'Подреди' }),
  ).toBeVisible()
  await page.keyboard.press('Shift')
  await drawer(page).getByRole('heading', { level: 3 }).first().click()
  await back()
  await expect(drawer(page)).toBeHidden()
  await expect(page).toHaveURL(/\/proekti$/)

  // Closed, Back is Back again.
  await back()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.locator('h1')).toBeVisible()
})

test("a phone's Back asks the open drawer first", async ({ page }) => {
  // The close request itself comes from the system, so the browser's own
  // watchers are kept at hand and asked the way it asks them.
  await page.addInitScript(() => {
    type Watcher = EventTarget & { requestClose: () => void }
    const all = window as unknown as {
      CloseWatcher: new () => Watcher
      watchers: Watcher[]
    }
    all.watchers = []
    const Own = all.CloseWatcher
    all.CloseWatcher = class extends Own {
      constructor() {
        super()
        all.watchers.push(this)
      }
    }
  })
  const ask = () =>
    page.evaluate(() =>
      (
        window as unknown as { watchers: { requestClose: () => void }[] }
      ).watchers
        .at(-1)
        ?.requestClose(),
    )
  await openDrawer(page)
  await drawer(page).getByRole('button', { name: 'Подреди' }).click()
  await expect(
    drawer(page).getByRole('button', { name: 'Готово' }),
  ).toBeVisible()
  await ask()
  await expect(
    drawer(page).getByRole('button', { name: 'Подреди' }),
  ).toBeVisible()
  await ask()
  await expect(drawer(page)).toBeHidden()

  // The launcher that opened by itself leaves Back to the phone.
  await page.goto('/?drawer=1')
  await expect(drawer(page)).toBeVisible()
  await atRest(page)
  expect(
    await page.evaluate(
      () => (window as unknown as { watchers: unknown[] }).watchers.length,
    ),
  ).toBe(0)
})

test('on /en the tab speaks English, and the sheet says it does not', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/en')
  await expect(trigger(page)).toHaveAccessibleName('Apps (in Bulgarian)')
  await expect(trigger(page)).toContainText('Apps')
  expect(
    await trigger(page).evaluate(
      (el) => el.closest('[lang]')?.getAttribute('lang') ?? '',
    ),
  ).toBe('en')
  await trigger(page).click()
  const note = drawer(page).getByText('This list is in Bulgarian')
  await expect(note).toBeVisible()
  await expect(note).toHaveAttribute('lang', 'en')
  // A finger cannot start a search, so it is not told about one.
  await expect(drawer(page).getByText('Search it in English')).toBeVisible({
    visible: !hasTouch,
  })
  expect(
    await drawer(page)
      .getByRole('link')
      .first()
      .evaluate((el) => el.closest('[lang]')?.getAttribute('lang')),
  ).toBe('bg')
})

test('the glow stands behind the icon you point at, not behind its word', async ({
  page,
}) => {
  await openDrawer(page)
  const link = drawer(page).getByRole('link', { name: /онова за кухнята/ })
  // Where the icon stands before it steps forward.
  const off = await link.evaluate((app) => {
    const icon = app
      .querySelector('[data-project-icon]')!
      .getBoundingClientRect()
    const sheet = app.closest('[role="dialog"]')!
    app.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }),
    )
    const light = [...sheet.querySelectorAll<HTMLElement>('[style]')].find(
      (el) => el.style.getPropertyValue('--my'),
    )
    const y = Number.parseFloat(light?.style.getPropertyValue('--my') ?? '')
    const top = sheet.getBoundingClientRect().top
    return Math.abs(top + y - (icon.top + icon.height / 2))
  })
  expect(off).toBeLessThanOrEqual(1)
})

test('a contrast theme keeps every edge and mark of the drawer', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await openDrawer(page)
  const edges = await drawer(page).evaluate((sheet) => {
    const border = (el: Element | null) =>
      el ? Number.parseFloat(getComputedStyle(el).borderTopWidth) : 0
    const rule = getComputedStyle(
      sheet.querySelector('input')!.parentElement!,
      '::after',
    )
    return {
      sheet: border(sheet),
      tiles: [...sheet.querySelectorAll('li [data-project-icon]')].map(border),
      badge: border(sheet.querySelector('li [title]')),
      rule: rule.backgroundColor,
      canvas: getComputedStyle(sheet).backgroundColor,
    }
  })
  expect(edges.sheet).toBeGreaterThan(0)
  expect(edges.tiles).toHaveLength(projectSlugs.length)
  for (const tile of edges.tiles) expect(tile).toBeGreaterThan(0)
  expect(edges.badge).toBeGreaterThan(0)
  expect(edges.rule).not.toBe(edges.canvas)
})

test('a project that is not live goes to its page and closes the drawer', async ({
  page,
}) => {
  await openDrawer(page)
  const link = drawer(page).getByRole('link', {
    name: 'Повече за онова за приказките',
  })
  await expect(link).toHaveAttribute('href', '/proekti/dictum')
  await expect(link).not.toHaveAttribute('target', '_blank')
  // The mark on its corner says why it stays here, in a word.
  await expect(link.locator('[title]')).toHaveAttribute('title', 'Десктоп')
  await link.click()
  await expect(page).toHaveURL(/\/proekti\/dictum$/)
  await expect(drawer(page)).toBeHidden()
  await expect(page.locator('h1')).toBeVisible()
  await expect(trigger(page)).toBeVisible()
})

test('Escape, the close button and the scrim each close the drawer', async ({
  page,
}) => {
  await openDrawer(page)
  await page.keyboard.press('Escape')
  await expect(drawer(page)).toBeHidden()
  // Focus goes back to the tab, so the keyboard carries on from there.
  await expect(trigger(page)).toBeFocused()

  await trigger(page).click()
  await drawer(page).getByRole('button', { name: 'Затвори' }).click()
  await expect(drawer(page)).toBeHidden()

  await trigger(page).click()
  await expect(drawer(page)).toBeVisible()
  // The top left corner is scrim at every width.
  await page.mouse.click(8, 8)
  await expect(drawer(page)).toBeHidden()
  await expect(trigger(page)).toBeVisible()
})

test('pulling the tab up opens the drawer, dragging the handle down closes it', async ({
  page,
}) => {
  await page.goto('/')
  const tab = await trigger(page).boundingBox()
  if (!tab) throw new Error('no tab')
  const x = tab.x + tab.width / 2
  const y = tab.y + 14
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y - 60, { steps: 6 })
  await page.mouse.up()
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await atRest(page)

  // A short drag lets go before the threshold: the sheet stays.
  const box = await sheet.boundingBox()
  if (!box) throw new Error('no sheet')
  const hx = box.x + box.width / 2
  const hy = box.y + 10
  await page.mouse.move(hx, hy)
  await page.mouse.down()
  await page.mouse.move(hx, hy + 20, { steps: 4 })
  // Held still first, so letting go is not a flick.
  await page.waitForTimeout(250)
  await page.mouse.up()
  await atRest(page)
  await expect(sheet).toBeVisible()
  expect((await sheet.boundingBox())?.y).toBe(box.y)

  // A long one closes it.
  await page.mouse.move(hx, hy)
  await page.mouse.down()
  await page.mouse.move(hx, hy + 260, { steps: 8 })
  await page.mouse.up()
  await expect(sheet).toBeHidden()
})

test('a pull let go early opens nothing, and a tap still does', async ({
  page,
}) => {
  await page.goto('/')
  const tab = await trigger(page).boundingBox()
  if (!tab) throw new Error('no tab')
  const x = tab.x + tab.width / 2
  const y = tab.y + 20
  await page.mouse.move(x, y)
  await page.mouse.down()
  // Past a tap's slop, short of the pull, and let go over the tab itself,
  // so the browser still sends a click.
  await page.mouse.move(x, y - 14, { steps: 4 })
  await page.mouse.up()
  await page.waitForTimeout(400)
  await expect(drawer(page)).toBeHidden()
  await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false')

  await trigger(page).click()
  await expect(drawer(page)).toBeVisible()
})

test('dragging the grid down closes the drawer and opens no project', async ({
  page,
  context,
}) => {
  await openDrawer(page)
  const sheet = drawer(page)
  const { x, y } = await onGrid(page)
  let opened = 0
  context.on('page', () => opened++)

  // A short drag over an icon is not a tap on it: the sheet comes back and
  // nothing opens.
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 30, { steps: 4 })
  await page.waitForTimeout(250)
  await page.mouse.up()
  await atRest(page)
  await expect(sheet).toBeVisible()

  // A long one closes it.
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + 260, { steps: 8 })
  await page.mouse.up()
  await expect(sheet).toBeHidden()
  await expect(page).toHaveURL(/\/$/)
  expect(opened).toBe(0)
})

test('a finger swipes the grid down to close the drawer', async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, 'touch only')
  await openDrawer(page)
  const { x, y } = await onGrid(page)
  // Real touch events, which is what a phone sends: the grid scrolls, so
  // the browser would otherwise keep the swipe for itself.
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', dy = 0) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + dy }],
    })
  await touch('touchStart')
  for (const dy of [6, 14, 40, 90, 150, 220, 280]) {
    await touch('touchMove', dy)
    await page.waitForTimeout(16)
  }
  await touch('touchEnd')
  await expect(drawer(page)).toBeHidden()
  await expect(page).toHaveURL(/\/$/)
})

test('/?drawer=1 starts in the drawer, offers the site and cleans the URL', async ({
  page,
}) => {
  // Only its own query goes: the rest of the URL is somebody else's.
  await page.goto('/?foo=bar&drawer=1#section')
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await expect.poll(() => new URL(page.url()).search).toBe('?foo=bar')
  expect(new URL(page.url()).hash).toBe('#section')
  // The entry keeps the router's state, so Back and Forward still work.
  expect(await page.evaluate(() => window.history.state)).not.toBeNull()

  // One way out here too, and it says where it leads.
  await expect(wayOut(page)).toHaveCount(1)
  await sheet.getByRole('button', { name: 'Към сайта' }).click()
  await expect(sheet).toBeHidden()
  await expect(page.locator('h1')).toBeVisible()

  // The query is gone, so a reload stays on the site.
  await page.reload()
  await expect(trigger(page)).toBeVisible()
  await expect(drawer(page)).toBeHidden()

  // The router went along with the new URL: away and Back lands on it.
  await page.locator('header').getByRole('link', { name: 'Проекти' }).click()
  await expect(page).toHaveURL(/\/proekti$/)
  await page.goBack()
  await expect.poll(() => new URL(page.url()).search).toBe('?foo=bar')
  await expect(page.locator('h1')).toBeVisible()
  await expect(drawer(page)).toBeHidden()
})

test('any other value of the query is left alone', async ({ page }) => {
  await page.goto('/?drawer=0')
  await expect(trigger(page)).toBeVisible()
  await expect(drawer(page)).toBeHidden()
  expect(new URL(page.url()).search).toBe('?drawer=0')
})

test('installed, the hub starts in the drawer once per session', async ({
  page,
}) => {
  // What an installed iOS app reports; other phones say it through the
  // display-mode media query, which the component reads the same way.
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'standalone', {
      get: () => true,
    })
  })
  await page.goto('/')
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Към сайта' }).click()
  await expect(sheet).toBeHidden()

  // Moving on and reloading must not put it back over the page.
  await page.goto('/proekti')
  await expect(page.locator('h1')).toBeVisible()
  await expect(trigger(page)).toBeVisible()
  await expect(drawer(page)).toBeHidden()

  // It is still the launcher when you ask for it.
  await trigger(page).click()
  await expect(sheet.getByRole('button', { name: 'Към сайта' })).toBeVisible()
})

test('a 360px phone fits the open drawer without sideways scroll', async ({
  page,
  hasTouch,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/?drawer=1')
  const sheet = drawer(page)
  await expect(sheet).toBeVisible()
  await atRest(page)

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)

  // As the launcher it fills the phone, with the site a strip above it.
  const box = await sheet.boundingBox()
  expect(box?.x).toBeGreaterThanOrEqual(0)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(360)
  expect(box?.height).toBeGreaterThanOrEqual(740 - 40)

  // Every target is at least 44px, inside the sheet, and no за-фраза is cut
  // off or broken inside a word.
  const targets = await sheet.locator('a, button').evaluateAll((all) =>
    all.map((el) => {
      // A small button takes its 44px through ::after.
      const after = getComputedStyle(el, '::after')
      const grow =
        after.content === 'none' ? 0 : -2 * Number.parseFloat(after.top)
      const r = el.getBoundingClientRect()
      const label = el.querySelector('span:last-child')
      return {
        name: el.getAttribute('aria-label') ?? el.textContent,
        left: r.left,
        right: r.right,
        width: r.width,
        height: r.height + grow,
        clipped: label ? label.scrollWidth > label.clientWidth : false,
      }
    }),
  )
  // Every project, the way out and Подреди.
  expect(targets.length).toBe(projectSlugs.length + 2)
  for (const t of targets) {
    expect(t.width, t.name ?? '').toBeGreaterThanOrEqual(44)
    expect(t.height, t.name ?? '').toBeGreaterThanOrEqual(44)
    expect(t.left, t.name ?? '').toBeGreaterThanOrEqual(0)
    expect(t.right, t.name ?? '').toBeLessThanOrEqual(360)
    expect(t.clipped, t.name ?? '').toBe(false)
  }

  // The blank and the word "Подреди" end on the right edge of the last icon
  // in a row, and "Към сайта" stands at the foot, by the thumb. That leaves
  // the за-фраза room to be read. A finger has no blank.
  const edges = await sheet.evaluate((el) => {
    const button = el.querySelector('button')!
    const range = document.createRange()
    range.selectNodeContents(button)
    const blank = el.querySelector('input')!.parentElement!
    return {
      word: range.getBoundingClientRect().right,
      blank: blank.getBoundingClientRect().right,
      room: blank.getBoundingClientRect().width,
      icon: el
        .querySelector('li:nth-child(4) [data-project-icon]')!
        .getBoundingClientRect().right,
    }
  })
  expect(Math.abs(edges.word - edges.icon)).toBeLessThanOrEqual(1)
  if (!hasTouch) {
    expect(Math.abs(edges.blank - edges.icon)).toBeLessThanOrEqual(1)
    expect(edges.room).toBeGreaterThanOrEqual(110)
  }
  const out = await wayOut(page).boundingBox()
  expect(out?.y).toBeGreaterThan(740 - 100)
  expect((out?.y ?? 0) + (out?.height ?? 0)).toBeLessThanOrEqual(740)

  // Closed, the tab is a 44px target too, clear of both sides. It shows
  // 36px above the bottom edge and takes the rest through ::after.
  await page.keyboard.press('Escape')
  await expect(trigger(page)).toBeVisible()
  const tab = await trigger(page).evaluate((el) => {
    const r = el.getBoundingClientRect()
    return {
      left: r.left,
      right: r.right,
      shown: window.innerHeight - r.top,
      touch:
        window.innerHeight -
        r.top -
        Number.parseFloat(getComputedStyle(el, '::after').top),
    }
  })
  expect(tab.shown).toBe(36)
  expect(tab.touch).toBeGreaterThanOrEqual(44)
  expect(tab.left).toBeGreaterThan(0)
  expect(tab.right).toBeLessThan(360)
})

test('on a project page the tab makes way for the sticky action', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/proekti/onova-za-smetkata')
  await expect(trigger(page)).toBeVisible()

  // Past the header's own action: the bar comes up, the tab steps down.
  const bar = page.locator('[data-sticky-cta]')
  await page.evaluate(() => window.scrollTo(0, 1200))
  await expect(bar).toHaveAttribute('data-shown', '')
  await expect(bar).toBeVisible()
  await expect(trigger(page)).toBeHidden()
  // Out of the way altogether, not only unseen: nothing of it is left on
  // screen for the bar's own button to sit under.
  await expect
    .poll(() => trigger(page).evaluate((el) => el.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(740)

  // Back at the top the bar goes and the tab returns.
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(bar).toBeHidden()
  await expect(trigger(page)).toBeVisible()
})

test('the drawer passes axe (WCAG 2.2 AA) both ways in, light and dark', async ({
  page,
}) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    for (const launcher of [true, false]) {
      // Motion off, so axe never reads a half-risen sheet.
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await page.goto(launcher ? '/?drawer=1' : '/')
      if (!launcher) await trigger(page).click()
      await expect(drawer(page)).toBeVisible()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(
        results.violations.map((v) => `${v.id}: ${v.help}`),
        `${launcher ? 'launcher' : 'drawer'} in ${colorScheme}`,
      ).toEqual([])
    }
  }
})

test('the tab never covers the end of the page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  )
  const tab = await trigger(page).boundingBox()
  const last = await page.locator('footer p').last().boundingBox()
  if (!tab || !last) throw new Error('nothing to measure')
  expect(last.y + last.height).toBeLessThanOrEqual(tab.y)
})

test('the manifest installs the hub as a launcher', async ({ request }) => {
  const response = await request.get('/manifest.webmanifest')
  expect(response.status()).toBe(200)
  const manifest = (await response.json()) as {
    display: string
    start_url: string
    icons: { src: string; type: string }[]
    shortcuts: { url: string; icons: { src: string }[] }[]
  }
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/?drawer=1')
  expect(manifest.icons.length).toBeGreaterThan(0)
  expect(manifest.shortcuts.length).toBeGreaterThan(0)
  for (const icon of [
    ...manifest.icons,
    ...manifest.shortcuts.flatMap((s) => s.icons),
  ]) {
    const image = await request.get(icon.src)
    expect(image.status(), icon.src).toBe(200)
    expect(image.headers()['content-type'], icon.src).toBe('image/png')
  }
})

test('a shortcut of the installed hub leads out to its project', async ({
  request,
}) => {
  const manifest = (await (
    await request.get('/manifest.webmanifest')
  ).json()) as { shortcuts: { url: string }[] }
  for (const { url } of manifest.shortcuts) {
    // Inside the hub, as a manifest demands, and out from there.
    expect(url).toMatch(/^\/otvori\/[a-z0-9-]+$/)
    const response = await request.get(url, { maxRedirects: 0 })
    expect(response.status(), url).toBe(307)
    expect(response.headers().location).toMatch(/^https:\/\/\w+\.onovaza\.com/)
    expect(response.headers()['x-robots-tag']).toBe('noindex')
  }

  // One that does not open anywhere goes to its page, as in the drawer.
  const stays = await request.get('/otvori/dictum', { maxRedirects: 0 })
  expect(stays.headers().location).toBe('/proekti/dictum')
  for (const path of ['/otvori/nyama', '/otvori']) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

// The names under the icons wrap between words and never inside one.
test('no за-фраза is broken in the middle of a word on a small phone', async ({
  page,
}) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('/?drawer=1')
    await atRest(page)
    const broken = await drawer(page)
      .getByRole('link')
      .evaluateAll((links) =>
        links.flatMap((link) => {
          const label = link.lastElementChild
          const text = label?.firstChild
          if (!label || !text) return ['no label']
          const range = document.createRange()
          range.selectNodeContents(text)
          const lines = new Set(
            [...range.getClientRects()].map((r) => Math.round(r.top)),
          )
          const words = (label.textContent ?? '').split(' ').length
          return lines.size > words ? [label.textContent] : []
        }),
      )
    expect(broken, `${width}px`).toEqual([])
  }
})

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

import { watchConsole } from './console'
import { atRest, drawer, openDrawer, trigger } from './drawer'
import { projectSlugs } from './pages'

// The drawer as the owner's launcher: Подреди and the pins, the row of the
// last opened, the keyboard, and what is new since the last visit. What it
// remembers is in localStorage (src/lib/drawer-memory.ts).

const PINS = 'onova-za:drawer-pins'
const RECENT = 'onova-za:drawer-recent'
const VISIT = 'onova-za:drawer-visit'

const section = (page: Page, name: string) =>
  drawer(page).getByRole('region', { name, exact: true })
// The за-фрази under a group's name, in order.
const words = (page: Page, name: string) =>
  section(page, name).locator('li:not([aria-hidden])')
const status = (page: Page) => drawer(page).getByRole('status')

const pinsKept = (page: Page) =>
  page.evaluate(
    (key) =>
      (
        JSON.parse(localStorage.getItem(key) ?? '{"slugs":[]}') as {
          slugs: string[]
        }
      ).slugs,
    PINS,
  )

// What an earlier visit left behind.
async function remember(page: Page, entries: Record<string, unknown>) {
  await page.addInitScript((all) => {
    // Once: a reload must find what the page itself wrote.
    if (sessionStorage.getItem('seeded')) return
    sessionStorage.setItem('seeded', '1')
    for (const [key, value] of Object.entries(all)) {
      localStorage.setItem(
        key,
        typeof value === 'string' ? value : JSON.stringify(value),
      )
    }
  }, entries)
}

const pinned = (...slugs: string[]) => ({ [PINS]: { v: 1, slugs } })

async function arrange(page: Page) {
  await drawer(page).getByRole('button', { name: 'Подреди' }).click()
  await expect(
    drawer(page).getByRole('button', { name: 'Готово' }),
  ).toBeFocused()
  await atRest(page)
}

const middle = async (locator: Locator) => {
  const box = await locator.boundingBox()
  if (!box) throw new Error('not on screen')
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const tile = (page: Page, za: string) =>
  drawer(page).getByRole('button', {
    name: new RegExp(`^(Закачи|Премести) онова за ${za}(,|$)`),
  })

test.describe('Подреди', () => {
  test('pins, moves and unpins with taps alone, and keeps it', async ({
    page,
  }) => {
    const problems = watchConsole(page)
    await openDrawer(page)
    await arrange(page)
    await expect(drawer(page)).toContainText(
      'Натисни проект, за да го закачиш. Натисни закачен, за да го преместиш или откачиш.',
    )

    // A press pins it, and the bar offers what to do with it.
    await tile(page, 'кафето').click()
    await tile(page, 'приказките').click()
    await expect(words(page, 'Закачени')).toHaveText(['кафето', 'приказките'])
    await expect(status(page)).toHaveText(
      'Онова за приказките е закачено, място 2 от 2.',
    )
    const forward = drawer(page).getByRole('button', {
      name: 'Премести онова за приказките по-напред',
    })
    await forward.click()
    await expect(words(page, 'Закачени')).toHaveText(['приказките', 'кафето'])
    // First already: the button says so and does nothing, but keeps the focus.
    await expect(forward).toHaveAttribute('aria-disabled', 'true')
    await expect(forward).toBeFocused()
    expect(await pinsKept(page)).toEqual(['dictum', 'onova-za-kafeto'])

    // Back to the links: the pins come first and stand nowhere else.
    await drawer(page).getByRole('button', { name: 'Готово' }).click()
    await expect(
      drawer(page).getByRole('button', { name: 'Подреди' }),
    ).toBeFocused()
    await expect(drawer(page).getByRole('heading', { level: 3 })).toHaveText([
      'Закачени',
      'Мои',
      'За клиенти',
    ])
    await expect(drawer(page).getByRole('link')).toHaveCount(
      projectSlugs.length,
    )
    await expect(words(page, 'Закачени')).toHaveText(['приказките', 'кафето'])

    // And after a reload.
    await page.reload()
    await trigger(page).click()
    await expect(words(page, 'Закачени')).toHaveText(['приказките', 'кафето'])

    // Unpinned, it is back where the registry has it.
    await arrange(page)
    await tile(page, 'приказките').click()
    await drawer(page)
      .getByRole('button', { name: 'Откачи онова за приказките' })
      .click()
    await expect(tile(page, 'приказките')).toBeFocused()
    await expect(tile(page, 'приказките')).toHaveAccessibleName(
      'Закачи онова за приказките',
    )
    await drawer(page).getByRole('button', { name: 'Готово' }).click()
    const own = await words(page, 'Мои').allInnerTexts()
    expect(own.indexOf('приказките')).toBe(own.indexOf('клиентите') - 1)
    expect(problems).toEqual([])
  })

  test('works from the keyboard, and says what happens', async ({ page }) => {
    await remember(page, pinned('onova-za-kafeto', 'dictum', 'a-el-key'))
    await openDrawer(page)
    await arrange(page)
    // Whichever stands first today.
    const first = await words(page, 'Мои').first().innerText()

    // Down from the pins to the first project, Enter pins it.
    await tile(page, 'кафето').focus()
    await page.keyboard.press('ArrowDown')
    await expect(tile(page, first)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(tile(page, first)).toBeFocused()
    await expect(words(page, 'Закачени')).toHaveText([
      'кафето',
      'приказките',
      'мебелите',
      first,
    ])

    // It is lifted: the arrows move it, and the focus stays with it.
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(status(page)).toHaveText(`Онова за ${first}: място 2 от 4.`)
    await page.keyboard.press('Home')
    await expect(status(page)).toHaveText(`Онова за ${first}: място 1 от 4.`)
    // Space puts it down, and the arrows walk again.
    await page.keyboard.press('Space')
    await expect(status(page)).toContainText('е оставено, място 1 от 4')
    await page.keyboard.press('ArrowRight')
    await expect(tile(page, 'кафето')).toBeFocused()

    // Escape puts back only the last move, then leaves Подреди, then closes.
    await page.keyboard.press('Space')
    await expect(status(page)).toContainText('Стрелките го местят')
    await page.keyboard.press('End')
    await page.keyboard.press('Escape')
    await expect(words(page, 'Закачени')).toHaveText([
      first,
      'кафето',
      'приказките',
      'мебелите',
    ])
    await expect(status(page)).toContainText('е върнато, място 2 от 4')
    await page.keyboard.press('Escape')
    await expect(
      drawer(page).getByRole('button', { name: 'Подреди' }),
    ).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    expect(await pinsKept(page)).toEqual([
      expect.any(String),
      'onova-za-kafeto',
      'dictum',
      'a-el-key',
    ])
  })

  test('a mouse drags to reorder, to pin and to unpin', async ({
    page,
    hasTouch,
  }) => {
    test.skip(hasTouch, 'mouse only')
    await remember(page, pinned('onova-za-kafeto', 'dictum', 'a-el-key'))
    await openDrawer(page)
    await arrange(page)
    const sheet = await drawer(page).boundingBox()

    async function drag(za: string, to: { x: number; y: number }) {
      const from = await middle(tile(page, za))
      await page.mouse.move(from.x, from.y)
      await page.mouse.down()
      await page.mouse.move(from.x + 12, from.y, { steps: 2 })
      await page.mouse.move(to.x, to.y, { steps: 8 })
      await page.mouse.up()
      await atRest(page)
    }

    await drag('кафето', await middle(tile(page, 'мебелите')))
    await expect(words(page, 'Закачени')).toHaveText([
      'приказките',
      'мебелите',
      'кафето',
    ])
    await drag('кухнята', await middle(tile(page, 'приказките')))
    await expect(words(page, 'Закачени')).toHaveText([
      'кухнята',
      'приказките',
      'мебелите',
      'кафето',
    ])
    await drag('мебелите', await middle(section(page, 'За клиенти')))
    await expect(words(page, 'Закачени')).toHaveText([
      'кухнята',
      'приказките',
      'кафето',
    ])
    // The sheet itself never moved.
    expect((await drawer(page).boundingBox())?.y).toBe(sheet?.y)

    // Escape in the middle of a drag drops nothing.
    const from = await middle(tile(page, 'кафето'))
    await page.mouse.move(from.x, from.y)
    await page.mouse.down()
    await page.mouse.move(from.x - 200, from.y, { steps: 5 })
    await page.keyboard.press('Escape')
    await page.mouse.up()
    await expect(words(page, 'Закачени')).toHaveText([
      'кухнята',
      'приказките',
      'кафето',
    ])
  })

  test('a finger drags a pin, holds to pick up another, and still scrolls', async ({
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'touch only')
    // Short enough for the grid to scroll.
    await page.setViewportSize({ width: 390, height: 560 })
    await remember(page, pinned('onova-za-kafeto', 'dictum', 'a-el-key'))
    await openDrawer(page)
    await arrange(page)
    const cdp = await page.context().newCDPSession(page)
    async function swipe(
      from: { x: number; y: number },
      to: { x: number; y: number },
      hold = 0,
    ) {
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', k = 0) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints:
            type === 'touchEnd'
              ? []
              : [
                  {
                    x: from.x + (to.x - from.x) * k,
                    y: from.y + (to.y - from.y) * k,
                  },
                ],
        })
      await send('touchStart')
      await page.waitForTimeout(hold)
      for (let i = 1; i <= 10; i++) {
        await send('touchMove', i / 10)
        await page.waitForTimeout(16)
      }
      await send('touchEnd')
      await atRest(page)
    }
    const scrolled = () =>
      page.evaluate(
        () => document.querySelector('#app-drawer-body')?.scrollTop ?? 0,
      )

    // A pin follows the finger at once, down included: neither the grid nor
    // the sheet goes with it.
    await swipe(
      await middle(tile(page, 'кафето')),
      await middle(tile(page, 'мебелите')),
    )
    await expect(words(page, 'Закачени')).toHaveText([
      'приказките',
      'мебелите',
      'кафето',
    ])

    // A swipe over the rest scrolls, and pins nothing. "Готово" stays.
    const done = drawer(page).getByRole('button', { name: 'Готово' })
    const doneAt = await done.boundingBox()
    const kitchen = await middle(tile(page, 'кухнята'))
    await swipe(kitchen, { x: kitchen.x, y: kitchen.y - 120 })
    await expect.poll(scrolled).toBeGreaterThan(20)
    expect(await done.boundingBox()).toEqual(doneAt)
    await expect(words(page, 'Закачени')).toHaveCount(3)
    await page.evaluate(() =>
      document.querySelector('#app-drawer-body')?.scrollTo(0, 0),
    )

    // Held for a moment, it comes loose and can be carried to the pins.
    await swipe(
      await middle(tile(page, 'кухнята')),
      await middle(tile(page, 'приказките')),
      350,
    )
    await expect(words(page, 'Закачени')).toHaveText([
      'кухнята',
      'приказките',
      'мебелите',
      'кафето',
    ])

    // Down over the grid does not close the drawer here; the handle does.
    const heading = await middle(section(page, 'Мои').getByRole('heading'))
    await swipe(heading, { x: heading.x, y: heading.y + 200 })
    await expect(drawer(page)).toBeVisible()
    const top = await drawer(page).boundingBox()
    if (!top) throw new Error('no sheet')
    const handle = { x: top.x + top.width / 2, y: top.y + 10 }
    await swipe(handle, { x: handle.x, y: handle.y + 260 })
    await expect(drawer(page)).toBeHidden()
  })

  test('fits a 360px phone with 44px targets and passes axe', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await remember(
      page,
      pinned(
        'ilindenche',
        'pops-and-love',
        'dictum',
        'onova-za-kafeto',
        'onova-za-klientite',
      ),
    )
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
      await openDrawer(page)
      await arrange(page)
      await tile(page, 'детската градина').click()

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0)
      const small = await drawer(page)
        .locator('button')
        .evaluateAll((all) =>
          all.flatMap((el) => {
            const after = getComputedStyle(el, '::after')
            const grow =
              after.content === 'none' ? 0 : -2 * Number.parseFloat(after.top)
            const r = el.getBoundingClientRect()
            return r.width < 44 || r.height + grow < 44 || r.right > 360
              ? [el.getAttribute('aria-label') ?? el.textContent]
              : []
          }),
        )
      expect(small).toEqual([])

      // Five are pinned, a whole row of Мои among them: the outlines they
      // leave keep the row open, and nothing lies over the next group.
      const [own, client] = await Promise.all(
        ['Мои', 'За клиенти'].map((name) =>
          section(page, name).evaluate((el) => ({
            top: el.getBoundingClientRect().top,
            bottom: Math.max(
              ...[...el.querySelectorAll('li > *')].map(
                (child) => child.getBoundingClientRect().bottom,
              ),
            ),
          })),
        ),
      )
      expect(own.bottom).toBeLessThanOrEqual(client.top)

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(
        results.violations.map((v) => `${v.id}: ${v.help}`),
        colorScheme,
      ).toEqual([])
    }
  })

  test('never breaks a word of the chosen name, from 320px up', async ({
    page,
  }) => {
    await remember(page, pinned('onova-za-kafeto'))
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 740 })
      await openDrawer(page)
      await arrange(page)
      for (const za of ['приказките', 'детската градина']) {
        await tile(page, za).click()
        const name = drawer(page)
          .getByRole('group', { name: `Онова за ${za}` })
          .getByText(za, { exact: true })
        const { lines, right } = await name.evaluate((el) => {
          const range = document.createRange()
          range.selectNodeContents(el)
          const rects = [...range.getClientRects()]
          return {
            lines: new Set(rects.map((r) => Math.round(r.top))).size,
            right: Math.max(...rects.map((r) => r.right)),
          }
        })
        expect(lines, `${za} at ${width}`).toBeLessThanOrEqual(
          za.split(' ').length,
        )
        expect(right, `${za} at ${width}`).toBeLessThanOrEqual(width)
      }
    }
  })

  test('large text wraps the header and the bar, and covers nothing', async ({
    page,
    isMobile,
  }) => {
    // The site's own header is wider than a phone at these sizes, and a phone
    // then lays the whole page out wider. The sheet is the same in both.
    test.skip(isMobile, 'the same sheet at the same width as on a computer')
    await page.setViewportSize({ width: 390, height: 740 })
    await remember(page, pinned('onova-za-kafeto'))
    for (const root of [21, 32]) {
      await page.goto('/')
      await page.addStyleTag({
        content: `html { font-size: ${root}px !important }`,
      })
      await trigger(page).focus()
      await page.keyboard.press('Enter')
      await atRest(page)
      const check = async (where: string) => {
        const wrong = await drawer(page).evaluate((sheet) => {
          const title = document.createRange()
          title.selectNodeContents(sheet.querySelector('h2')!.lastChild!)
          const t = title.getBoundingClientRect()
          const buttons = [...sheet.querySelectorAll('button')].filter(
            (b) => !b.closest('#app-drawer-body'),
          )
          return buttons.flatMap((b) => {
            const r = b.getBoundingClientRect()
            const off = r.left < 0 || r.right > window.innerWidth
            const over =
              r.left < t.right &&
              r.right > t.left &&
              r.top < t.bottom &&
              r.bottom > t.top
            return off || over
              ? [b.getAttribute('aria-label') ?? b.innerText]
              : []
          })
        })
        expect(wrong, `${where} at ${root}px`).toEqual([])
      }
      await check('open')
      await drawer(page).getByRole('button', { name: 'Подреди' }).click()
      await tile(page, 'приказките').click()
      await check('Подреди')
    }
  })
})

test.describe('последно отваряни', () => {
  test('come up with the next opening, never under the finger', async ({
    page,
    context,
  }) => {
    // The projects themselves are not what is tested here.
    await context.route(/https:\/\/\w+\.onovaza\.com/, (route) =>
      route.fulfill({ body: 'ok' }),
    )
    await openDrawer(page)
    const headings = drawer(page).getByRole('heading', { level: 3 })
    await expect(headings).toHaveText(['Мои', 'За клиенти'])
    const own = await words(page, 'Мои').allInnerTexts()

    const popup = page.waitForEvent('popup')
    await drawer(page)
      .getByRole('link', { name: 'Отвори онова за кухнята' })
      .click()
    await (await popup).close()
    await expect(headings).toHaveText(['Мои', 'За клиенти'])
    // A project with its page here counts too.
    await drawer(page)
      .getByRole('link', { name: /онова за приказките/ })
      .click()
    await expect(page).toHaveURL(/dictum$/)

    await trigger(page).click()
    await expect(headings).toHaveText([
      'Последно отваряни',
      'Мои',
      'За клиенти',
    ])
    await expect(words(page, 'Последно отваряни')).toHaveText([
      'приказките',
      'кухнята',
    ])
    // The grid under it is whole, in its own order.
    await expect(words(page, 'Мои')).toHaveText(own)
    // And Подреди is about that grid, not about the last opened.
    await expect(
      section(page, 'Последно отваряни').getByRole('button', {
        name: 'Подреди',
      }),
    ).toHaveCount(0)
    await expect(
      section(page, 'Мои').getByRole('button', { name: 'Подреди' }),
    ).toBeVisible()
  })

  test('are left out when the pins hold them all, and in the first launcher', async ({
    page,
  }) => {
    await remember(page, {
      ...pinned('dictum', 'onova-za-kafeto'),
      [RECENT]: { v: 1, slugs: ['dictum'] },
    })
    await openDrawer(page)
    await expect(section(page, 'Закачени')).toBeVisible()
    await expect(section(page, 'Последно отваряни')).toBeHidden()

    await page.evaluate((key) => {
      localStorage.setItem(key, '{"v":1,"slugs":["a-el-key","dictum"]}')
    }, RECENT)
    await page.goto('/?drawer=1')
    await expect(section(page, 'Закачени')).toBeVisible()
    await expect(section(page, 'Последно отваряни')).toBeHidden()
    // From the second time on they are there, without the pinned ones.
    await page.goto('/proekti?drawer=1')
    await expect(words(page, 'Последно отваряни')).toHaveText(['мебелите'])
  })
})

test.describe('the keyboard', () => {
  test('one key opens the drawer, and Escape gives the focus back', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(trigger(page)).toHaveAttribute(
      'aria-keyshortcuts',
      'Control+K Meta+K',
    )
    const link = page.locator('header').getByRole('link', { name: 'Проекти' })
    await link.focus()
    await page.keyboard.press('Control+k')
    await expect(drawer(page)).toBeVisible()
    const field = drawer(page).getByRole('textbox', { name: 'Намери проект' })
    await expect(field).toBeFocused()

    // Typed in Latin, with the first match ready to open.
    await page.keyboard.type('smet')
    await expect(field).toHaveValue('smet')
    await expect(drawer(page).getByRole('link')).toHaveText(['сметката'])
    await expect(status(page)).toHaveText('Enter отваря онова за сметката.')

    // Escape clears first, then closes.
    await page.keyboard.press('Escape')
    await expect(field).toHaveValue('')
    await expect(drawer(page).getByRole('link')).toHaveCount(
      projectSlugs.length,
    )
    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    await expect(link).toBeFocused()
  })

  test('works with a Bulgarian layout on', async ({ page }) => {
    await page.goto('/')
    await expect(trigger(page)).toBeVisible()
    // What the browser sends for the K key under БДС.
    const taken = () =>
      page.evaluate(() => {
        const e = new KeyboardEvent('keydown', {
          key: 'н',
          code: 'KeyK',
          ctrlKey: true,
          bubbles: true,
          cancelable: true,
        })
        document.body.dispatchEvent(e)
        return e.defaultPrevented
      })
    await expect.poll(taken).toBe(true)
    await expect(drawer(page)).toBeVisible()
  })

  test('the key stays out of text fields and other dialogs', async ({
    page,
  }) => {
    // Once through first, so React is done with the page this adds to.
    await openDrawer(page)
    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    for (const html of [
      '<input id="t">',
      '<textarea id="t"></textarea>',
      '<div id="t" contenteditable="true">x</div>',
      '<div role="dialog" aria-label="x"><button id="t">x</button></div>',
    ]) {
      await page.evaluate((h) => {
        document.querySelector('#host')?.remove()
        const host = document.createElement('div')
        host.id = 'host'
        host.innerHTML = h
        document.querySelector('main')?.prepend(host)
        document.querySelector<HTMLElement>('#t')?.focus()
      }, html)
      await page.keyboard.press('Control+k')
      await page.waitForTimeout(100)
      await expect(trigger(page), html).toHaveAttribute(
        'aria-expanded',
        'false',
      )
    }
    // A button takes no text.
    await page.evaluate(() => {
      document.querySelector('#host')!.innerHTML = '<button id="t">x</button>'
      document.querySelector<HTMLElement>('#t')?.focus()
    })
    await page.keyboard.press('Control+k')
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true')
  })

  test('typing anywhere filters, Enter opens the first match', async ({
    page,
  }) => {
    await openDrawer(page)
    const before = await drawer(page).boundingBox()
    // Nothing has the focus but the sheet.
    await page.keyboard.type('d')
    await expect(drawer(page).getByRole('textbox')).toBeFocused()
    // Playwright presses keys only for Latin letters; these it puts straight
    // in the field. In Cyrillic, a name that is written in Latin.
    await page.keyboard.press('Backspace')
    await page.keyboard.type('Диктум')
    await expect(drawer(page).getByRole('link')).toHaveText(['приказките'])
    // The sheet does not shrink under the hand that types.
    // Where there is no mouse the header comes with the first letter.
    expect((await drawer(page).boundingBox())?.height).toBeGreaterThanOrEqual(
      before?.height ?? Infinity,
    )

    await page.keyboard.type('xx')
    await expect(drawer(page).getByRole('link')).toHaveCount(0)
    await expect(status(page)).toHaveText('Няма такъв проект.')
    await page.keyboard.press('Enter')
    await expect(drawer(page)).toBeVisible()
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Backspace')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/proekti\/dictum$/)
    await expect(drawer(page)).toBeHidden()
  })

  test('Enter opens a live project in a new tab', async ({ page, context }) => {
    await context.route(/https:\/\/\w+\.onovaza\.com/, (route) =>
      route.fulfill({ body: 'ok' }),
    )
    await openDrawer(page)
    await page.keyboard.type('kafe')
    const popup = page.waitForEvent('popup')
    await page.keyboard.press('Enter')
    expect(new URL((await popup).url()).host).toBe('kafeto.onovaza.com')
    await expect(drawer(page).getByRole('textbox')).toHaveValue('')
  })

  test('the arrows walk the grid both ways and back to the field', async ({
    page,
  }) => {
    // Two rows of pins, so a new project moves nothing here.
    await remember(
      page,
      pinned(
        'onova-za-smetkata',
        'onova-za-imotite',
        'onova-za-kuhnyata',
        'spisak-za-kamping',
        'onova-za-kafeto',
        'dictum',
      ),
    )
    await openDrawer(page)
    const at = (za: string) =>
      expect(
        section(page, 'Закачени').getByRole('link', {
          name: new RegExp(`за ${za}`),
        }),
      ).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await at('сметката')
    await page.keyboard.press('ArrowRight')
    await at('имотите')
    await page.keyboard.press('ArrowDown')
    await at('приказките')
    // Out of the pins into the next group, and back.
    await page.keyboard.press('ArrowDown')
    await expect(section(page, 'Мои').locator('a:focus')).toHaveCount(1)
    await page.keyboard.press('ArrowUp')
    await expect(
      section(page, 'Закачени').locator('li:nth-child(n + 5) a:focus'),
    ).toHaveCount(1)
    await page.keyboard.press('ArrowUp')
    await expect(
      section(page, 'Закачени').locator('li:nth-child(-n + 4) a:focus'),
    ).toHaveCount(1)
    await page.keyboard.press('ArrowUp')
    await expect(drawer(page).getByRole('textbox')).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await at('сметката')
  })

  test('"онова за" alone picks nothing, and Latin letters find Cyrillic', async ({
    page,
  }) => {
    await openDrawer(page)
    const links = drawer(page).getByRole('link')
    for (const typed of ['z', 'onova za']) {
      await page.keyboard.type(typed)
      await expect(drawer(page).getByRole('textbox')).toHaveValue(typed)
      await expect(links).toHaveCount(projectSlugs.length)
      await page.keyboard.press('Enter')
      await expect(drawer(page)).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(drawer(page).getByRole('textbox')).toHaveValue('')
    }
    await page.keyboard.type('zzz')
    await expect(links).toHaveCount(0)
    await page.keyboard.press('Escape')
    await page.keyboard.type('kuhnqta')
    await expect(links).toHaveText(['кухнята'])
  })

  test('finds a project by what it is about', async ({ page }) => {
    await openDrawer(page)
    await page.keyboard.type('recipes')
    await expect(drawer(page).getByRole('link')).toHaveText(['кухнята'])
  })

  test('a finger never brings up the phone keyboard', async ({
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'touch only')
    await openDrawer(page)
    await expect(drawer(page)).toBeFocused()
    // A tap where the field is lands on the header under it.
    const at = await middle(drawer(page).getByRole('textbox'))
    await page.touchscreen.tap(at.x, at.y)
    await expect(drawer(page).getByRole('textbox')).not.toBeFocused()
    // And nobody without a keyboard is told about a key.
    await page.keyboard.press('Escape')
    await expect(trigger(page).locator('kbd')).toBeHidden()
  })
})

test.describe('Ново', () => {
  test('marks nothing on a first visit', async ({ page }) => {
    await openDrawer(page)
    await expect(drawer(page).getByRole('link', { name: /ново$/ })).toHaveCount(
      0,
    )
    await expect(drawer(page).getByText('Ново', { exact: true })).toHaveCount(0)
  })

  test('marks news since the last visit, once', async ({ page }) => {
    // Every date in the registry is old one day; the page's clock is not.
    await page.clock.setFixedTime(new Date('2026-12-23T10:00:00+02:00'))
    const seen = Object.fromEntries(projectSlugs.map((s) => [s, '2026-12-22']))
    await remember(page, {
      [VISIT]: {
        v: 1,
        news: { ...seen, dictum: '2026-12-01' },
        launcher: false,
      },
    })
    await openDrawer(page)
    const fresh = drawer(page).getByRole('link', { name: /, ново$/ })
    await expect(fresh).toHaveCount(1)
    await expect(fresh).toHaveAccessibleName(
      'Повече за онова за приказките (десктоп), ново',
    )
    await expect(fresh.getByText('Ново')).toBeVisible()

    // Seen: the next opening has nothing new to say.
    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    await trigger(page).click()
    await expect(drawer(page)).toBeVisible()
    await expect(fresh).toHaveCount(0)
  })
})

test('broken and blocked storage leave a working drawer', async ({ page }) => {
  const problems = watchConsole(page)
  await remember(page, {
    [PINS]: '{"v":1,"slugs":["gone","dictum",7]}',
    [RECENT]: 'not json',
    [VISIT]: '{"v":9}',
  })
  await openDrawer(page)
  await expect(words(page, 'Закачени')).toHaveText(['приказките'])
  await expect(section(page, 'Последно отваряни')).toBeHidden()

  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
  })
  await openDrawer(page)
  await expect(drawer(page).getByRole('link')).toHaveCount(projectSlugs.length)
  // It still works for as long as the page lives.
  await arrange(page)
  await tile(page, 'кафето').click()
  await drawer(page).getByRole('button', { name: 'Готово' }).click()
  await page.keyboard.press('Escape')
  await trigger(page).click()
  await expect(words(page, 'Закачени')).toHaveText(['кафето'])
  expect(problems).toEqual([])
})

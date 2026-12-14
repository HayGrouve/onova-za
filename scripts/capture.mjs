// Screenshot a page for a project's cover or screens, as WebP:
//
//   pnpm capture <url> <out.webp> --frame browser|phone
//     [--dark] [--wait-for <selector>] [--full] [--storage <state.json>]
//     [--click <selector>] [--top <selector>] [--clip <selector>]
//
// browser: a 1440x900 window, saved at 1440x900.
// phone:   a 390x844 phone at 2x, saved at 780x1688.
// --dark asks the page for its dark theme, --wait-for waits for a selector
// before the shot, --full takes the whole page, and --storage loads a
// Playwright storage state (cookies, localStorage) for pages behind Вход.
// --click clicks a selector first, to open a menu or fill a form; repeat it
// for several clicks, in order. Then --top scrolls a selector to the top
// edge, so no line of text is cut there, and --clip shoots only that
// selector's box.
// Motion is reduced and paused, fonts and the network settle first.
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'

import { chromium, devices } from '@playwright/test'
import sharp from 'sharp'

const FRAMES = {
  browser: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  phone: {
    ...devices['Pixel 7'],
    viewport: { width: 390, height: 844 },
    screen: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  },
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    frame: { type: 'string', default: 'browser' },
    dark: { type: 'boolean', default: false },
    'wait-for': { type: 'string' },
    full: { type: 'boolean', default: false },
    storage: { type: 'string' },
    click: { type: 'string', multiple: true, default: [] },
    top: { type: 'string' },
    clip: { type: 'string' },
  },
})

const [url, out] = positionals
// Own keys only, so `--frame constructor` is not taken for a frame.
const frame = Object.hasOwn(FRAMES, values.frame)
  ? FRAMES[values.frame]
  : undefined
if (!url || !out?.endsWith('.webp') || !frame) {
  console.error(
    'Usage: pnpm capture <url> <out.webp> --frame browser|phone [--dark] [--wait-for <selector>] [--full] [--storage <state.json>] [--click <selector>] [--top <selector>] [--clip <selector>]',
  )
  process.exit(1)
}

const browser = await chromium.launch()
try {
  const context = await browser.newContext({
    ...frame,
    colorScheme: values.dark ? 'dark' : 'light',
    reducedMotion: 'reduce',
    locale: 'bg-BG',
    timezoneId: 'Europe/Sofia',
    storageState: values.storage,
  })
  const page = await context.newPage()
  await page.goto(url, { waitUntil: 'load' })
  // Apps with a live connection never go quiet, so settle for 10 seconds.
  await page
    .waitForLoadState('networkidle', { timeout: 10_000 })
    .catch(() => {})
  if (values['wait-for']) await page.waitForSelector(values['wait-for'])
  await page.evaluate(() => document.fonts.ready)
  for (const selector of values.click) {
    await page.locator(selector).first().click()
    await page.waitForTimeout(200)
  }
  if (values.top) {
    await page
      .locator(values.top)
      .first()
      .evaluate((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top, behavior: 'instant' })
      })
  }
  // Let the clicks and the scroll settle before the shot.
  if (values.top || values.click.length > 0) await page.waitForTimeout(500)

  const options = { animations: 'disabled', caret: 'hide' }
  const png = values.clip
    ? await page.locator(values.clip).first().screenshot(options)
    : await page.screenshot({ ...options, fullPage: values.full })
  mkdirSync(dirname(out), { recursive: true })
  const info = await sharp(png).webp({ quality: 82 }).toFile(out)
  console.log(`${out}: ${info.width}x${info.height}, ${info.size} bytes`)
} finally {
  await browser.close()
}

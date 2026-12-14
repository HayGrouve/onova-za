import type { Page } from '@playwright/test'

// Every console error, CSP report and uncaught error a page logs, as text.
// A blocked request under the Content Security Policy shows up here, so an
// empty list means the policy let everything the page needed through.
export function watchConsole(page: Page) {
  const problems: string[] = []
  page.on('console', (message) => {
    const text = message.text()
    if (message.type() === 'error' || /Content Security Policy/i.test(text)) {
      problems.push(`${message.type()}: ${text}`)
    }
  })
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
  return problems
}

import { request, type FullConfig } from '@playwright/test'

// Previews sit behind Vercel Authentication. Once, before the specs, trade
// the bypass secret for Vercel's bypass cookie and save it as the storage
// state every page and request starts from. A cookie, not a header on
// every request: a custom header on Clerk's cross-origin requests would
// fail their CORS preflight.
export default async function previewBypass(config: FullConfig) {
  const { baseURL, storageState } = config.projects[0].use
  const secret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
  if (!baseURL || !secret || typeof storageState !== 'string') return

  const context = await request.newContext({
    baseURL,
    extraHTTPHeaders: {
      'x-vercel-protection-bypass': secret,
      'x-vercel-set-bypass-cookie': 'true',
    },
  })
  const response = await context.get('/')
  if (!response.ok()) {
    throw new Error(
      `The preview answered ${response.status()} with the bypass secret. Is VERCEL_AUTOMATION_BYPASS_SECRET the project's current one?`,
    )
  }
  await context.storageState({ path: storageState })
  await context.dispose()
}

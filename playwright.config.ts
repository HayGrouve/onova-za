import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { defineConfig, devices } from '@playwright/test'

const port = Number(process.env.PORT ?? 3200)

// BASE_URL points the specs at a deployed site (a Vercel preview, see
// .github/workflows/preview-e2e.yml) instead of a local `pnpm start`.
const deployed = process.env.BASE_URL
// Previews sit behind Vercel Authentication. With the bypass secret,
// e2e/preview-bypass.ts fetches Vercel's bypass cookie once and every page
// and request starts from it.
const bypass = Boolean(deployed && process.env.VERCEL_AUTOMATION_BYPASS_SECRET)

// Local runs read the Clerk keys from .env.local, as `next build` does. CI
// passes them as env instead; without them the Clerk specs skip. A deployed
// site was built with its own keys, so it reads none.
if (!deployed) {
  try {
    process.loadEnvFile('.env.local')
  } catch {
    // No .env.local: keyless, like CI on a fork.
  }
}

// Specs that sign in on the Clerk dev instance. They run once, on desktop,
// after the setup project has fetched a testing token. Never against a
// deployed site.
const clerkSpecs = /\.clerk\.spec\.ts$/

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  // Does nothing unless there is a preview to get through.
  globalSetup: './e2e/preview-bypass.ts',
  use: {
    baseURL: deployed ?? `http://127.0.0.1:${port}`,
    // One file per preview host: the runner and its workers each read this
    // config, so the name must not depend on the process.
    storageState: bypass
      ? join(tmpdir(), `onova-za-bypass-${new URL(deployed ?? '').host}.json`)
      : undefined,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: clerkSpecs,
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      testIgnore: clerkSpecs,
    },
    ...(deployed
      ? []
      : [
          { name: 'clerk setup', testMatch: /clerk\.setup\.ts$/ },
          {
            name: 'clerk',
            use: { ...devices['Desktop Chrome'] },
            testMatch: clerkSpecs,
            dependencies: ['clerk setup'],
          },
        ]),
  ],
  webServer: deployed
    ? undefined
    : {
        command: `pnpm start -p ${port}`,
        url: `http://127.0.0.1:${port}`,
        reuseExistingServer: !process.env.CI,
      },
})

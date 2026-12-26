import { defineConfig, devices } from '@playwright/test'

// The daily production check (.github/workflows/uptime.yml). No local
// server: it only talks to https://onovaza.com and its subdomains.
export default defineConfig({
  testDir: '.',
  testMatch: '*uptime.check.ts',
  retries: 2,
  // A host that accepts connections and never answers costs every check of it
  // three timeouts. Side by side they take minutes, and the other hosts still
  // get their turn.
  fullyParallel: true,
  workers: 4,
  // Below the job's 15 minutes: GitHub cancels a job that runs over, and a
  // cancelled run may alert nobody. This ends it as a failed one.
  globalTimeout: 10 * 60_000,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], baseURL: 'https://onovaza.com' },
})

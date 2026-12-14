import { defineConfig, devices } from '@playwright/test'

// The daily production check (.github/workflows/uptime.yml). No local
// server: it only talks to https://onovaza.com and its subdomains.
export default defineConfig({
  testDir: '.',
  testMatch: '*uptime.check.ts',
  retries: 2,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], baseURL: 'https://onovaza.com' },
})

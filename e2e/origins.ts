import { hostedRedirects, movedRedirects } from '../next.config'

// Every address the daily check expects to answer 200: the site, Clerk's
// Frontend API and each project's subdomain. The subdomains are where
// next.config.ts redirects `onovaza.com/<name>`, so a new project is checked
// from the day it gets its redirect. tests/uptime.test.ts checks none is
// missing.
export const origins = [
  'https://onovaza.com',
  'https://clerk.onovaza.com',
  ...[...movedRedirects, ...hostedRedirects]
    .filter(({ source }) => !source.includes(':'))
    .map(({ destination }) => destination),
]

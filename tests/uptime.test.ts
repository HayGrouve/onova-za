import { PHASE_PRODUCTION_SERVER } from 'next/constants'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { deletionHooks } from '../e2e/deletion-hooks'
import { origins } from '../e2e/origins'
import config from '../next.config'
import { akauntProjects } from '@/lib/akaunt'
import { projects } from '@/lib/projects'

const SUBDOMAIN = /^https:\/\/[a-z0-9-]+\.onovaza\.com(?=\/|$)/

describe('the daily check', () => {
  it('asks every Акаунт project whether it hears about deleted accounts', () => {
    expect(Object.keys(deletionHooks).sort()).toEqual(
      akauntProjects.map((p) => p.akaunt.subdomain).sort(),
    )
    for (const origin of Object.values(deletionHooks)) {
      expect(origin).toMatch(/^https:\/\/[a-z0-9.-]+\.convex\.site$/)
    }
  })

  // All the redirects Next gets, not the lists origins.ts reads: a subdomain
  // that comes in through a new list must be checked too.
  it('opens the site, Clerk and every subdomain in next.config.ts', async () => {
    const { redirects } = await config(PHASE_PRODUCTION_SERVER)
    const inConfig = (await redirects!()).flatMap(
      ({ destination }) => destination.match(SUBDOMAIN) ?? [],
    )
    expect(inConfig).not.toHaveLength(0)
    expect([...origins].sort()).toEqual(
      [
        'https://onovaza.com',
        'https://clerk.onovaza.com',
        ...new Set(inConfig),
      ].sort(),
    )
  })

  it('opens every project that lives on a subdomain', () => {
    const live = projects.flatMap((p) => p.links.live?.match(SUBDOMAIN) ?? [])
    expect(live).not.toHaveLength(0)
    expect(origins).toEqual(expect.arrayContaining(live))
  })
})

// The policy differs on a preview and under `next dev`. The check runs in
// GitHub Actions, where neither variable is set; it must still expect what
// Vercel builds for production.
describe('the headers the daily check expects', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  async function headersIn(
    nodeEnv?: 'production' | 'development',
    vercelEnv?: string,
  ) {
    vi.stubEnv('NODE_ENV', nodeEnv)
    vi.stubEnv('VERCEL_ENV', vercelEnv)
    vi.resetModules()
    return (await import('../next.config')).securityHeaders
  }

  it('are the ones production sends', async () => {
    const production = await headersIn('production', 'production')
    expect(await headersIn()).toEqual(production)
    // The comparison can fail: these two do differ.
    expect(await headersIn('production', 'preview')).not.toEqual(production)
    expect(await headersIn('development')).not.toEqual(production)
  })
})

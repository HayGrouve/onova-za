import { describe, expect, it } from 'vitest'

import { hostedElsewhere, hostedRedirects } from '../next.config'
import { projects } from '@/lib/projects'

// Projects on `<name>.onovaza.com` without the Акаунт. `onovaza.com/<name>`
// 308s to each, like the Акаунт projects do through `moved`.
const SUBDOMAIN = /^https:\/\/([a-z0-9-]+)\.onovaza\.com\/?$/

describe('projects on a subdomain without the Акаунт', () => {
  it('are exactly the ones with an onovaza.com/<name> redirect', () => {
    const onSubdomain = projects
      .filter((p) => !p.akaunt)
      .flatMap((p) => p.links.live?.match(SUBDOMAIN)?.[1] ?? [])
    expect([...hostedElsewhere].sort()).toEqual(onSubdomain.sort())
  })

  it('redirect with the path kept', () => {
    for (const name of hostedElsewhere) {
      expect(hostedRedirects).toContainEqual({
        source: `/${name}/:path*`,
        destination: `https://${name}.onovaza.com/:path*`,
        permanent: true,
      })
    }
  })
})

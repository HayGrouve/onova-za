import { describe, expect, it } from 'vitest'

import { deletionHooks } from '../e2e/deletion-hooks'
import { akauntProjects } from '@/lib/akaunt'

describe('the daily check', () => {
  it('asks every Акаунт project whether it hears about deleted accounts', () => {
    expect(Object.keys(deletionHooks).sort()).toEqual(
      akauntProjects.map((p) => p.akaunt.subdomain).sort(),
    )
    for (const origin of Object.values(deletionHooks)) {
      expect(origin).toMatch(/^https:\/\/[a-z0-9.-]+\.convex\.site$/)
    }
  })
})

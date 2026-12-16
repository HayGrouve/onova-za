import { describe, expect, it, vi } from 'vitest'

import {
  endOtherSessions,
  otherSessionsText,
  SessionsUnknown,
} from '@/lib/other-sessions'

const here = { id: 'here', revoke: vi.fn() }
const other = (id: string, revoke = vi.fn(async () => {})) => ({ id, revoke })

describe('endOtherSessions', () => {
  it('ends every sign-in but this one', async () => {
    const phone = other('phone')
    const laptop = other('laptop')
    expect(await endOtherSessions([phone, here, laptop], 'here')).toEqual({
      ended: 2,
      left: 0,
    })
    expect(phone.revoke).toHaveBeenCalledOnce()
    expect(laptop.revoke).toHaveBeenCalledOnce()
    expect(here.revoke).not.toHaveBeenCalled()
  })

  it('has nothing to end when this is the only one', async () => {
    expect(await endOtherSessions([here], 'here')).toEqual({
      ended: 0,
      left: 0,
    })
  })

  it('does not take an unreadable list for "nowhere else"', async () => {
    await expect(endOtherSessions([], 'here')).rejects.toThrow(SessionsUnknown)
    const phone = other('phone')
    await expect(endOtherSessions([phone], 'here')).rejects.toThrow(
      SessionsUnknown,
    )
    expect(phone.revoke).not.toHaveBeenCalled()
  })

  it('goes on past one that fails and counts it', async () => {
    const stuck = other(
      'stuck',
      vi.fn(async () => {
        throw new Error('500')
      }),
    )
    const phone = other('phone')
    expect(await endOtherSessions([stuck, here, phone], 'here')).toEqual({
      ended: 1,
      left: 1,
    })
  })

  it('hands "verify again first" to the caller and stops', async () => {
    const error = { code: 'session_reverification_required' }
    const guarded = other(
      'guarded',
      vi.fn(async () => {
        throw error
      }),
    )
    const phone = other('phone')
    await expect(endOtherSessions([here, guarded, phone], 'here')).rejects.toBe(
      error,
    )
    expect(phone.revoke).not.toHaveBeenCalled()
  })
})

describe('otherSessionsText', () => {
  it('says what happened', () => {
    expect(otherSessionsText({ ended: 0, left: 0 })).toBe(
      'Не си влязъл никъде другаде.',
    )
    expect(otherSessionsText({ ended: 1, left: 0 })).toContain('1 друго място')
    expect(otherSessionsText({ ended: 2, left: 0 })).toContain('2 други места')
  })

  it('never says it is done while something is left', () => {
    for (const ended of [0, 1]) {
      const text = otherSessionsText({ ended, left: 2 })
      expect(text).not.toContain('Готово')
      expect(text).toContain('На 2 други места още си влязъл.')
    }
  })
})

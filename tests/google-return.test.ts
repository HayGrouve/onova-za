import { describe, expect, it } from 'vitest'

import { googleReturn } from '@/lib/google-return'

// What Clerk holds when Вход loads again after Google.
const nothing = {
  status: 'needs_identifier',
  isTransferable: false,
  existingSession: undefined,
  protectCheck: null,
}
const signIn = (over = {}) => ({
  ...nothing,
  firstFactorVerification: { error: null },
  ...over,
})
const signUp = (over = {}) => ({
  ...nothing,
  status: 'missing_requirements',
  ...over,
})

describe('googleReturn', () => {
  it('leaves an unfinished sign-in or sign-up to Clerk', () => {
    const unfinished = [
      [signIn({ status: 'complete' }), signUp()],
      [signIn({ isTransferable: true }), signUp()],
      [signIn(), signUp({ status: 'complete' })],
      [signIn(), signUp({ isTransferable: true })],
      [signIn({ existingSession: { sessionId: 'sess_1' } }), signUp()],
      [signIn(), signUp({ existingSession: { sessionId: 'sess_1' } })],
      [signIn({ protectCheck: {} }), signUp()],
      [signIn(), signUp({ protectCheck: {} })],
    ] as const
    for (const [i, u] of unfinished) {
      // Clerk may already count you as signed in before it has finished.
      expect(googleReturn(true, i, u)).toEqual({ then: 'finish' })
      expect(googleReturn(false, i, u)).toEqual({ then: 'finish' })
    }
  })

  it('sends you on when you are signed in and nothing is left to finish', () => {
    expect(googleReturn(true, signIn(), signUp())).toEqual({ then: 'go on' })
    // An old refusal does not matter once you are in.
    const refused = signIn({
      firstFactorVerification: { error: { code: 'oauth_access_denied' } },
    })
    expect(googleReturn(true, refused, signUp())).toEqual({ then: 'go on' })
  })

  it('hands back the error when you said no at Google', () => {
    const error = { code: 'oauth_access_denied' }
    expect(
      googleReturn(
        false,
        signIn({ firstFactorVerification: { error } }),
        signUp(),
      ),
    ).toEqual({ then: 'form', error })
  })

  it('does not read a new Google account as an error', () => {
    expect(
      googleReturn(
        false,
        signIn({
          isTransferable: true,
          firstFactorVerification: {
            error: { code: 'external_account_not_found' },
          },
        }),
        signUp(),
      ),
    ).toEqual({ then: 'finish' })
  })

  it('waits for Clerk when there is nothing to go by', () => {
    expect(googleReturn(false, signIn(), signUp())).toEqual({ then: 'finish' })
  })
})

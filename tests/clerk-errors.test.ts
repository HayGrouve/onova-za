import { ClerkAPIResponseError } from '@clerk/nextjs/errors'
import { describe, expect, it } from 'vitest'

import {
  CLERK_FALLBACK,
  CLERK_MESSAGES,
  clerkCodes,
  clerkMessage,
} from '@/lib/clerk-errors'

// What clerk-js throws for a failed Frontend API call.
const apiError = (...codes: string[]) =>
  new ClerkAPIResponseError('Clerk said no', {
    status: 422,
    data: codes.map((code) => ({
      code,
      message: `${code} in English`,
      long_message: `${code} in English, longer`,
    })),
  })

describe('Clerk errors', () => {
  it.each(Object.entries(CLERK_MESSAGES))(
    'words %s in our voice',
    (code, text) => {
      expect(clerkMessage(apiError(code))).toBe(text)
      // Bulgarian, ends a sentence, never Clerk's English.
      expect(text).toMatch(/[А-я]/)
      expect(text).toMatch(/[.!?]$/)
      expect(text).not.toContain('English')
    },
  )

  it('reads every error in the response, not only the first', () => {
    expect(clerkMessage(apiError('something_new', 'form_code_incorrect'))).toBe(
      CLERK_MESSAGES.form_code_incorrect,
    )
    expect(clerkCodes(apiError('a', 'b'))).toEqual(['a', 'b'])
  })

  it('takes the code of a runtime error too', () => {
    const runtime = Object.assign(new Error('x'), { code: 'too_many_requests' })
    expect(clerkCodes(runtime)).toEqual(['too_many_requests'])
    expect(clerkMessage(runtime)).toBe(CLERK_MESSAGES.too_many_requests)
  })

  it('falls back for anything it has no words for', () => {
    for (const error of [
      apiError('something_new'),
      apiError(),
      apiError('constructor'),
      new Error('network down'),
      'a string',
      null,
      undefined,
    ]) {
      expect(clerkMessage(error)).toBe(CLERK_FALLBACK)
    }
  })

  it('says "опити", never the counted form, after "много"', () => {
    for (const text of Object.values(CLERK_MESSAGES)) {
      expect(text).not.toMatch(/много\s+(\S+\s+)?опита\b/)
    }
  })
})

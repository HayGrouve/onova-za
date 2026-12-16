import { ClerkAPIResponseError } from '@clerk/nextjs/errors'
import { describe, expect, it } from 'vitest'

import {
  CLERK_CONTEXT_MESSAGES,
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

  it('asks Вход for its email where a field is missing', () => {
    expect(clerkMessage(apiError('form_param_missing'), 'vhod')).toBe(
      'Напиши имейла си.',
    )
    expect(clerkMessage(apiError('form_param_nil'), 'vhod')).toBe(
      'Напиши имейла си.',
    )
    // Everywhere else, the shared words.
    expect(clerkMessage(apiError('form_param_missing'))).toBe(
      'Напиши нещо, преди да продължиш.',
    )
  })

  it('falls back to the shared words on a page with its own', () => {
    expect(clerkMessage(apiError('form_code_incorrect'), 'vhod')).toBe(
      CLERK_MESSAGES.form_code_incorrect,
    )
    expect(clerkMessage(apiError('something_new'), 'vhod')).toBe(CLERK_FALLBACK)
    const own = 'Не стана с Google.'
    expect(clerkMessage(apiError('something_new'), 'vhod', own)).toBe(own)
    expect(clerkMessage(apiError('oauth_access_denied'), 'vhod', own)).toBe(
      CLERK_MESSAGES.oauth_access_denied,
    )
    expect(clerkMessage(apiError('constructor'), 'vhod')).toBe(CLERK_FALLBACK)
  })

  it.each(Object.entries(CLERK_CONTEXT_MESSAGES))(
    'overrides only codes the shared map knows, in %s',
    (_, words) => {
      for (const [code, text] of Object.entries(words)) {
        expect(Object.hasOwn(CLERK_MESSAGES, code)).toBe(true)
        expect(text).toMatch(/[А-я]/)
        expect(text).toMatch(/[.!?]$/)
      }
    },
  )

  it('says "опити", never the counted form, after "много"', () => {
    for (const text of [
      ...Object.values(CLERK_MESSAGES),
      ...Object.values(CLERK_CONTEXT_MESSAGES).flatMap(Object.values),
    ]) {
      expect(text).not.toMatch(/много\s+(\S+\s+)?опита\b/)
    }
  })
})

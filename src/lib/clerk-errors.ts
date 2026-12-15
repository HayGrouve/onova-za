import {
  isClerkAPIResponseError,
  isReverificationCancelledError,
} from '@clerk/nextjs/errors'

// Clerk's own messages are English and formal, so every error Вход and the
// Акаунт show is ours, from this one list. Used only by the 'use client'
// files under /vhod and /akaunt: the public pages never import Clerk.

export const CLERK_MESSAGES: Readonly<Record<string, string>> = {
  form_identifier_exists: 'Този имейл вече се ползва.',
  form_identifier_not_found: 'Това не прилича на имейл. Провери го.',
  form_param_format_invalid: 'Това не прилича на имейл. Провери го.',
  form_param_missing: 'Напиши нещо, преди да продължиш.',
  form_param_nil: 'Напиши нещо, преди да продължиш.',
  form_code_incorrect: 'Кодът не е верен. Провери го и опитай пак.',
  verification_expired: 'Кодът изтече. Прати си нов.',
  verification_failed: 'Твърде много грешни опити с този код. Прати си нов.',
  too_many_requests: 'Твърде много опити. Изчакай малко и опитай пак.',
  user_locked:
    'Входът ти е спрян за малко след много грешни опити. Опитай пак по-късно.',
  oauth_access_denied: 'Отказа достъпа в Google. Опитай пак или влез с имейл.',
}

// Where a page can say it more exactly. On Вход a missing field is the
// email: the code step checks its own field before Clerk is asked. Only
// the codes that differ; the rest come from CLERK_MESSAGES.
export type ClerkContext = 'vhod'
export const CLERK_CONTEXT_MESSAGES: Readonly<
  Record<ClerkContext, Readonly<Record<string, string>>>
> = {
  vhod: {
    form_param_missing: 'Напиши имейла си.',
    form_param_nil: 'Напиши имейла си.',
  },
}

// Anything not on the list.
export const CLERK_FALLBACK = 'Нещо се обърка. Опитай пак след малко.'

// Every code an error carries: all of an API response's errors, in order,
// or the one code a runtime error has.
export function clerkCodes(error: unknown): string[] {
  // Clerk's type guard throws on anything that is not an object.
  if (!error || typeof error !== 'object') return []
  if (isClerkAPIResponseError(error)) return error.errors.map((e) => e.code)
  return 'code' in error ? [String(error.code)] : []
}

// The first code we have words for wins, the page's own words before the
// shared ones; otherwise the fallback, which a page can word itself.
export function clerkMessage(
  error: unknown,
  context?: ClerkContext,
  fallback = CLERK_FALLBACK,
): string {
  const own = context ? CLERK_CONTEXT_MESSAGES[context] : {}
  for (const code of clerkCodes(error)) {
    if (Object.hasOwn(own, code)) return own[code]
    if (Object.hasOwn(CLERK_MESSAGES, code)) return CLERK_MESSAGES[code]
  }
  return fallback
}

// You closed the "Потвърди, че си ти" step: nothing to report.
export const wasCancelled = (error: unknown) =>
  isReverificationCancelledError(error)

// The parts of Clerk's sign-in and sign-up that tell what came back from
// Google.
type Attempt = {
  status: string | null
  isTransferable: boolean
  existingSession?: unknown
  protectCheck: unknown
}
type SignInAttempt = Attempt & { firstFactorVerification: { error: unknown } }

export type GoogleReturn =
  // Clerk's callback has something to finish, or nothing is known yet.
  | { then: 'finish' }
  // Already in: this is the Back button, or a reload of the Google address.
  | { then: 'go on' }
  // Google or Clerk said no, most often because you cancelled.
  | { then: 'form'; error: unknown }

const unfinished = (a: Attempt) =>
  a.status === 'complete' ||
  a.isTransferable ||
  Boolean(a.existingSession) ||
  Boolean(a.protectCheck)

/**
 * What Вход does when it loads on the address Google returns to. Anything
 * still open goes to Clerk's own callback first: until that has run, Clerk
 * may count you as signed in without having finished.
 */
export function googleReturn(
  signedIn: boolean,
  signIn: SignInAttempt,
  signUp: Attempt,
): GoogleReturn {
  if (unfinished(signIn) || unfinished(signUp)) return { then: 'finish' }
  if (signedIn) return { then: 'go on' }
  const { error } = signIn.firstFactorVerification
  return error ? { then: 'form', error } : { then: 'finish' }
}

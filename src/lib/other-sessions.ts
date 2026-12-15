import { clerkCodes } from './clerk-errors'

// One place your Акаунт is signed in, as Clerk lists it.
type Listed = { id: string; revoke: () => Promise<unknown> }

// Clerk could not say where you are signed in.
export class SessionsUnknown extends Error {}

/**
 * Ends every listed sign-in but the current one, and says how many it ended
 * and how many are left.
 *
 * Clerk answers with an empty list when it cannot read the sessions, so a
 * list without the current one is "unknown", never "nowhere else". When Clerk
 * wants a fresh code first, its error goes to the caller, which asks for the
 * code and runs this again.
 */
export async function endOtherSessions(
  listed: readonly Listed[],
  currentId: string,
): Promise<{ ended: number; left: number }> {
  if (!listed.some((s) => s.id === currentId)) throw new SessionsUnknown()
  let ended = 0
  let left = 0
  for (const session of listed) {
    if (session.id === currentId) continue
    try {
      await session.revoke()
      ended++
    } catch (error) {
      if (clerkCodes(error).includes('session_reverification_required')) {
        throw error
      }
      left++
    }
  }
  return { ended, left }
}

const places = (n: number) => (n === 1 ? '1 друго място' : `${n} други места`)

// What happened, in words. An access token Clerk gave out lives for up to a
// minute more, hence "до минута".
export function otherSessionsText({
  ended,
  left,
}: {
  ended: number
  left: number
}): string {
  if (left > 0) {
    const tail = `На ${places(left)} още си влязъл. Опитай пак.`
    return ended > 0
      ? `Спрях Входа ти на ${places(ended)}, но не навсякъде. ${tail}`
      : `Не успях да спра Входа ти. ${tail}`
  }
  if (ended === 0) return 'Не си влязъл никъде другаде.'
  return `Готово. Спрях Входа ти на ${places(ended)}. До минута там ще трябва да влезеш пак.`
}

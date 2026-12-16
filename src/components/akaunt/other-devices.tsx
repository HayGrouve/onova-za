'use client'

import { useClerk } from '@clerk/nextjs'
import { useState } from 'react'

import { clerkMessage, wasCancelled } from '@/lib/clerk-errors'
import {
  endOtherSessions,
  otherSessionsText,
  SessionsUnknown,
} from '@/lib/other-sessions'

import { ConfirmButton } from './confirm-button'
import { useSensitive } from './reverification'

// Ends your sign-in everywhere but in this browser: for a lost phone, or a
// computer you share. Clerk may ask for a fresh code first.
export function OtherDevices() {
  const clerk = useClerk()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const endOthers = useSensitive(async () => {
    const { session } = clerk
    if (!session) throw new SessionsUnknown()
    // Clerk keeps the list it first read on the user it holds. A touch brings
    // a new one, so a sign-in from a minute ago counts too.
    await session.touch()
    const listed = (await clerk.user?.getSessions()) ?? []
    return endOtherSessions(listed, session.id)
  })

  const run = async () => {
    setBusy(true)
    setStatus('')
    setError('')
    try {
      const result = await endOthers()
      const text = otherSessionsText(result)
      if (result.left > 0) setError(text)
      else setStatus(text)
    } catch (e) {
      if (wasCancelled(e)) return
      setError(
        e instanceof SessionsUnknown
          ? 'Не успях да видя къде другаде си влязъл, затова не спрях нищо. Опитай пак.'
          : clerkMessage(e),
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ConfirmButton
        ask={busy ? 'Спирам Входа…' : 'Излез от другите устройства'}
        yes="Да, излез"
        consequence="Навсякъде другаде ще трябва да влезеш пак. Тук оставаш влязъл."
        disabled={busy}
        onConfirm={() => void run()}
        variant="secondary"
        className="mt-3 h-auto w-full py-2 leading-snug whitespace-normal"
        groupClassName="mt-3"
      />
      <div aria-live="polite">
        {status && (
          <p className="mt-3 text-[0.9375rem] leading-normal font-semibold">
            {status}
          </p>
        )}
      </div>
      {error && (
        <p
          role="alert"
          className="text-destructive mt-3 text-[0.9375rem] leading-normal font-semibold"
        >
          {error}
        </p>
      )}
    </>
  )
}

'use client'

import type { EmailAddressResource, UserResource } from '@clerk/nextjs/types'
import { EnvelopeSimple } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { GoogleMark } from '@/components/vhod/google-mark'
import { clerkMessage, wasCancelled } from '@/lib/clerk-errors'

import { useSensitive } from './reverification'

// One way in: a box with a hairline, its rows split by the same hairline.
const BOX =
  'rounded-control divide-y divide-(--hairline-strong) shadow-[inset_0_0_0_1px_var(--hairline-strong)]'
const ROW = 'flex flex-wrap items-center gap-x-3 gap-y-1 py-2 pr-2 pl-4'
const HEAD = 'flex min-h-11 items-center gap-3 font-bold'

type Adding =
  | { kind: 'closed' }
  | { kind: 'email' }
  | { kind: 'code'; address: EmailAddressResource }

// Вход: the ways into the Акаунт. Google on or off, and the emails a code can
// go to. Adding, removing and switching are sensitive, so each may ask for a
// fresh code first (see ReverificationProvider).
export function VhodTab({ user }: { user: UserResource }) {
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<string | void>) => {
    setBusy(true)
    setError('')
    setStatus('')
    try {
      const done = await action()
      await user.reload()
      if (done) setStatus(done)
    } catch (e) {
      if (!wasCancelled(e)) setError(clerkMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const destroy = useSensitive((resource: { destroy: () => Promise<void> }) =>
    resource.destroy(),
  )
  const makePrimary = useSensitive((id: string) =>
    user.update({ primaryEmailAddressId: id }),
  )
  const connectGoogle = useSensitive(() =>
    user.createExternalAccount({
      strategy: 'oauth_google',
      redirectUrl: window.location.href,
    }),
  )

  const google = user.externalAccounts.find((a) => a.provider === 'google')
  const googleConnected = google?.verification?.status === 'verified'
  const primaryId = user.primaryEmailAddressId
  // The primary first, then confirmed, then any still waiting for a code.
  const rank = (a: EmailAddressResource) =>
    a.id === primaryId ? 0 : a.verification.status === 'verified' ? 1 : 2
  const emails = [...user.emailAddresses].sort((a, b) => rank(a) - rank(b))

  return (
    <div className="flex max-w-[40rem] flex-col gap-7">
      <p>
        Влизаш с Google или с код по имейл. И двата пътя водят до същия Акаунт.
      </p>

      <section aria-labelledby="vhod-google">
        <h3 id="vhod-google" className={HEAD}>
          <GoogleMark className="size-5 shrink-0" />
          Google
        </h3>
        <div className={`${BOX} mt-1`}>
          <div className={ROW}>
            <p className="min-w-0 flex-1 py-1.5 break-all hyphens-manual">
              {!google && (
                <span className="text-muted-foreground">Не е свързан</span>
              )}
              {google && googleConnected && google.emailAddress}
              {google && !googleConnected && 'Връзката не завърши.'}
            </p>
            {google ? (
              <RemoveButton
                label="Махни Google"
                consequence="Ще влизаш само с код по имейл."
                disabled={busy}
                onConfirm={() =>
                  run(async () => {
                    await destroy(google)
                    return 'Махнах Google. Влизаш с код по имейл.'
                  })
                }
              />
            ) : (
              <Button
                variant="secondary"
                size="sm"
                disabled={busy}
                aria-label="Свържи Google"
                onClick={() =>
                  run(async () => {
                    const account = await connectGoogle()
                    const to =
                      account.verification?.externalVerificationRedirectURL
                    if (to) window.location.assign(to.href)
                  })
                }
              >
                Свържи
              </Button>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="vhod-email">
        <h3 id="vhod-email" className={HEAD}>
          <EnvelopeSimple
            weight="bold"
            aria-hidden="true"
            className="size-5 shrink-0"
          />
          Код по имейл
        </h3>
        <ul className={`${BOX} mt-1`}>
          {emails.map((address) => {
            // destroy() clears the resource, so keep the string.
            const email = address.emailAddress
            const primary = address.id === primaryId
            const verified = address.verification.status === 'verified'
            return (
              <li key={address.id} className={ROW}>
                <p className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1 py-1.5">
                  <span className="break-all hyphens-manual">
                    {address.emailAddress}
                  </span>
                  {primary && <Badge>основен</Badge>}
                  {!verified && <Badge variant="outline">не е потвърден</Badge>}
                </p>
                {!primary && (
                  <div className="-ml-3 flex flex-wrap gap-1 sm:ml-0">
                    {verified && (
                      <Button
                        variant="quiet"
                        size="sm"
                        disabled={busy}
                        aria-label={`Направи ${address.emailAddress} основен`}
                        onClick={() =>
                          run(async () => {
                            await makePrimary(address.id)
                            return `Основният ти имейл вече е ${email}.`
                          })
                        }
                      >
                        Направи основен
                      </Button>
                    )}
                    <RemoveButton
                      label={`Махни ${address.emailAddress}`}
                      consequence={`Кодът за Вход вече няма да идва на ${email}.`}
                      disabled={busy}
                      onConfirm={() =>
                        run(async () => {
                          await destroy(address)
                          return `Махнах ${email}.`
                        })
                      }
                    />
                  </div>
                )}
              </li>
            )
          })}
        </ul>
        <AddEmail
          user={user}
          onAdded={(email) => {
            setError('')
            setStatus(`Добавих ${email}.`)
          }}
        />
      </section>

      <div aria-live="polite" className="empty:hidden">
        {status && (
          <p className="rounded-control bg-surface px-4 py-3 font-semibold">
            {status}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-destructive font-semibold">
          {error}
        </p>
      )}
    </div>
  )
}

// "Махни" asks once, in the row: what removing it means, then a red
// "Да, махни" and "Откажи". Focus starts on Откажи, so a double Enter never
// removes anything; Escape cancels and focus goes back to "Махни".
function RemoveButton({
  label,
  consequence,
  disabled,
  onConfirm,
}: {
  label: string
  consequence: string
  disabled: boolean
  onConfirm: () => void
}) {
  const [asking, setAsking] = useState(false)
  const removeRef = useRef<HTMLButtonElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const refocus = useRef(false)

  useEffect(() => {
    if (asking) cancelRef.current?.focus()
    else if (refocus.current) {
      refocus.current = false
      removeRef.current?.focus()
    }
  }, [asking])

  const cancel = () => {
    refocus.current = true
    setAsking(false)
  }

  if (!asking) {
    return (
      <Button
        ref={removeRef}
        variant="quiet"
        size="sm"
        disabled={disabled}
        aria-label={label}
        onClick={() => setAsking(true)}
      >
        Махни
      </Button>
    )
  }

  return (
    <div
      role="group"
      aria-label={label}
      className="flex basis-full flex-wrap items-center gap-2 py-1 pl-3 sm:pl-0"
      onKeyDown={(e) => {
        if (e.key === 'Escape') cancel()
      }}
    >
      <p className="w-full text-[0.9375rem] font-semibold">{consequence}</p>
      <Button
        variant="danger"
        size="sm"
        disabled={disabled}
        onClick={() => {
          setAsking(false)
          onConfirm()
        }}
      >
        Да, махни
      </Button>
      <Button ref={cancelRef} variant="quiet" size="sm" onClick={cancel}>
        Откажи
      </Button>
    </div>
  )
}

function AddEmail({
  user,
  onAdded,
}: {
  user: UserResource
  onAdded: (email: string) => void
}) {
  const [adding, setAdding] = useState<Adding>({ kind: 'closed' })
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const create = useSensitive((value: string) =>
    user.createEmailAddress({ email: value }),
  )

  const step = async (action: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (e) {
      if (!wasCancelled(e)) setError(clerkMessage(e))
    } finally {
      setBusy(false)
    }
  }

  const close = () => {
    setAdding({ kind: 'closed' })
    setEmail('')
    setCode('')
    setError('')
  }

  if (adding.kind === 'closed') {
    return (
      <Button
        variant="secondary"
        onClick={() => setAdding({ kind: 'email' })}
        className="mt-3"
      >
        Добави имейл
      </Button>
    )
  }

  const errorId = 'add-email-error'
  const errorLine = error && (
    <p
      id={errorId}
      role="alert"
      className="text-destructive text-[0.9375rem] font-semibold"
    >
      {error}
    </p>
  )

  if (adding.kind === 'email') {
    return (
      <form
        className="mt-4 flex max-w-md flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          void step(async () => {
            const address = await create(email.trim())
            await address.prepareVerification({ strategy: 'email_code' })
            setAdding({ kind: 'code', address })
          })
        }}
      >
        <label htmlFor="add-email" className="font-semibold">
          Нов имейл
        </label>
        <Input
          id="add-email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {errorLine}
        <div className="mt-2 flex gap-2">
          <Button type="submit" disabled={busy}>
            Прати код
          </Button>
          <Button type="button" variant="quiet" onClick={close}>
            Откажи
          </Button>
        </div>
      </form>
    )
  }

  const { address } = adding
  return (
    <form
      className="mt-4 flex max-w-md flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        void step(async () => {
          const verified = await address.attemptVerification({
            code: code.trim(),
          })
          if (verified.verification.status !== 'verified') {
            setError('Кодът не е верен. Провери го и опитай пак.')
            return
          }
          await user.reload()
          close()
          onAdded(verified.emailAddress)
        })
      }}
    >
      <p className="mb-2">
        Пратих код на{' '}
        <strong className="break-all hyphens-manual">
          {address.emailAddress}
        </strong>
        .
      </p>
      <label htmlFor="add-email-code" className="font-semibold">
        Код от имейла
      </label>
      <Input
        id="add-email-code"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        value={code}
        onChange={(e) => setCode(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="max-w-48 font-mono text-lg tracking-[0.3em]"
      />
      {errorLine}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="submit" disabled={busy || code.trim().length === 0}>
          Потвърди
        </Button>
        <Button
          type="button"
          variant="quiet"
          disabled={busy}
          onClick={() =>
            step(async () => {
              setCode('')
              await address.prepareVerification({ strategy: 'email_code' })
            })
          }
        >
          Прати нов код
        </Button>
        <Button
          type="button"
          variant="quiet"
          disabled={busy}
          onClick={() =>
            step(async () => {
              // The half-added address would sit in the list unconfirmed.
              await address.destroy().catch(() => {})
              await user.reload()
              close()
            })
          }
        >
          Откажи
        </Button>
      </div>
    </form>
  )
}

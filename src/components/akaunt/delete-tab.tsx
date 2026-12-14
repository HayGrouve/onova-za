'use client'

import type { UserResource } from '@clerk/nextjs/types'
import { Warning } from '@phosphor-icons/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { clerkMessage, wasCancelled } from '@/lib/clerk-errors'
import { paths } from '@/lib/paths'

import { useSensitive } from './reverification'
import type { PanelProject } from './types'

const CONFIRM = 'ИЗТРИЙ'

const list = new Intl.ListFormat('bg', { type: 'conjunction' })

// Изтрий Акаунта: deletes the Clerk user. Each project then removes what it
// holds through its own `user.deleted` webhook (#14, #20), so the copy names
// every project from hub data instead of a hand-typed list.
export function DeleteTab({
  user,
  projects,
  onDeleting,
}: {
  user: UserResource
  projects: PanelProject[]
  onDeleting: (deleting: boolean) => void
}) {
  const router = useRouter()
  const [typed, setTyped] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const remove = useSensitive(() => user.delete())
  const confirmed = typed.trim().toLocaleUpperCase('bg') === CONFIRM

  const submit = async () => {
    setBusy(true)
    setError('')
    // Without the user Clerk reports "signed out"; the panel must not read
    // that as a reason to send you to Вход.
    onDeleting(true)
    try {
      await remove()
      router.push(paths.home())
    } catch (e) {
      onDeleting(false)
      if (!wasCancelled(e)) setError(clerkMessage(e))
      setBusy(false)
    }
  }

  const zas = projects.map((p) => `онова за ${p.za}`)

  return (
    <div className="flex max-w-[40rem] flex-col gap-6">
      {projects.length > 0 && (
        <p>
          Искаш да махнеш само данните си от един проект? Това става в
          настройките му, в „Данни“. Акаунтът ти остава.
        </p>
      )}
      {/* The one thing here that cannot be undone, so it looks like nothing
          else on the page: a red edge, a red button and a word to type. */}
      <form
        aria-labelledby="iztriy-akaunta"
        className="rounded-control flex flex-col gap-2 bg-[color-mix(in_oklab,var(--destructive)_5%,transparent)] p-4 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--destructive)_45%,transparent)] sm:p-5"
        onSubmit={(e) => {
          e.preventDefault()
          if (confirmed) void submit()
        }}
      >
        <h3
          id="iztriy-akaunta"
          className="text-destructive flex items-center gap-2 text-lg font-bold"
        >
          <Warning weight="bold" aria-hidden="true" className="size-5" />
          Изтрий Акаунта
        </h3>
        <p className="mb-3">
          {projects.length > 0
            ? `Изтрива Акаунта ти и всичко твое в ${list.format(zas)}. Абонаментите спират. Излизаш от всички проекти. Не може да се върне.`
            : 'Изтрива Акаунта ти: името, имейлите и начините, по които влизаш. Излизаш от всички проекти. Не може да се върне.'}
        </p>
        <label htmlFor="delete-confirm" className="font-semibold">
          Напиши {CONFIRM}, за да потвърдиш
        </label>
        <Input
          id="delete-confirm"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'delete-error' : undefined}
          className="max-w-xs"
        />
        {error && (
          <p
            id="delete-error"
            role="alert"
            className="text-destructive text-[0.9375rem] font-semibold"
          >
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="danger"
          disabled={!confirmed || busy}
          className="mt-3 self-start"
        >
          Изтрий Акаунта завинаги
        </Button>
      </form>
    </div>
  )
}

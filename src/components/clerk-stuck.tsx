'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { Button, buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'

// How long Вход and the Акаунт wait for Clerk before they admit defeat.
export const CLERK_LOAD_TIMEOUT_MS = 10_000

// Clerk's script can be blocked (an ad blocker, a dead network), and then
// it never loads. True once it has had its time and still is not there.
export function useClerkStuck(isLoaded: boolean) {
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    if (isLoaded) return
    const timer = window.setTimeout(() => setStuck(true), CLERK_LOAD_TIMEOUT_MS)
    return () => window.clearTimeout(timer)
  }, [isLoaded])
  return stuck && !isLoaded
}

// What both pages say then, and the way on. `what` is the thing that did
// not load, in the form that follows "заредя": "Входа", "Акаунта".
export function ClerkStuck({ what }: { what: string }) {
  return (
    <>
      <div role="alert">
        <p className="font-semibold">Не успях да заредя {what}.</p>
        <p className="text-muted-foreground mt-2 max-w-[34rem]">
          Провери връзката си. Ако ползваш блокер на реклами, разреши
          onovaza.com и опитай пак.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => window.location.reload()}>Опитай пак</Button>
        <Link
          href={paths.home()}
          className={buttonVariants({ variant: 'secondary' })}
        >
          Към началото
        </Link>
      </div>
    </>
  )
}

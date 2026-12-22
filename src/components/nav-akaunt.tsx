'use client'

import { UserIcon } from '@phosphor-icons/react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

import { paths } from '@/lib/paths'

import styles from './site-header.module.css'
import { useAkauntInitial, useSignedIn } from './use-signed-in'

type Look = 'header' | 'footer'

// The one Акаунт link, without loading Clerk. The static HTML always says
// "Вход"; once the page runs, Clerk's cookie decides whether it says
// "Акаунт" instead. In the header it is a small block, with your initial
// when signed in; in the footer it is a plain link.
export function NavAkaunt({ look = 'header' }: { look?: Look }) {
  const pathname = usePathname()
  // Reading the query keeps it in redirect_url, but in a static page it only
  // exists in the browser, so the prerendered HTML is this fallback.
  return (
    <Suspense
      fallback={
        <AkauntLink
          look={look}
          signedIn={false}
          initial=""
          pathname={pathname}
          query=""
        />
      }
    >
      <LiveAkauntLink look={look} pathname={pathname} />
    </Suspense>
  )
}

function LiveAkauntLink({ look, pathname }: { look: Look; pathname: string }) {
  const query = useSearchParams().toString()
  // The header survives client navigation (e.g. coming back from Вход), and
  // a new path re-renders this, which re-reads the cookie.
  const signedIn = useSignedIn()
  const initial = useAkauntInitial()
  return (
    <AkauntLink
      look={look}
      signedIn={signedIn}
      initial={initial}
      pathname={pathname}
      query={query}
    />
  )
}

function AkauntLink({
  look,
  signedIn,
  initial,
  pathname,
  query,
}: {
  look: Look
  signedIn: boolean
  initial: string
  pathname: string
  query: string
}) {
  const current = [paths.vhod(), paths.akaunt()].some(
    (base) => pathname === base || pathname.startsWith(`${base}/`),
  )
  const here = query ? `${pathname}?${query}` : pathname
  const link = {
    href: signedIn ? paths.akaunt() : paths.vhod(here),
    // Prefetching /vhod or /akaunt would download their Clerk chunk on
    // every page this nav is on; the click loads it instead.
    prefetch: false,
  }
  if (look === 'footer') {
    return (
      <Link {...link} className="link-quiet">
        {signedIn ? 'Акаунт' : 'Вход'}
      </Link>
    )
  }
  return (
    <Link
      {...link}
      aria-current={current ? 'page' : undefined}
      className={styles.akaunt}
    >
      <span className={styles.states}>
        <span
          className={styles.state}
          data-shown={signedIn ? undefined : ''}
          aria-hidden={signedIn ? true : undefined}
        >
          Вход
        </span>
        <span
          className={`${styles.state} ${styles.stateIn}`}
          data-shown={signedIn ? '' : undefined}
          aria-hidden={signedIn ? undefined : true}
        >
          {/* The disc is decoration: the link is already called "Акаунт". */}
          <span className={styles.disc} aria-hidden="true">
            {initial || <UserIcon weight="fill" />}
          </span>
          Акаунт
        </span>
      </span>
    </Link>
  )
}

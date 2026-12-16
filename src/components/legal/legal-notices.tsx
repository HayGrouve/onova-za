'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { formatLegalDate, legalNotices, type LegalChanges } from '@/lib/legal'
import { paths } from '@/lib/paths'

const PAGES = {
  privacy: {
    name: 'Поверителността',
    verb: 'се променя',
    href: paths.privacy(),
  },
  terms: { name: 'Условията', verb: 'се променят', href: paths.terms() },
  processing: {
    name: 'Условията за обработване на данни в онова за клиентите',
    verb: 'се променят',
    href: paths.processing(),
  },
} as const

const never = () => () => {}
const today = () => new Date().toISOString().slice(0, 10)

// The material changes to the legal pages, on /vhod and /akaunt until 30 days
// after their date (#31). Both pages are static, so the date is read in the
// browser: the HTML holds no notice, and one shows once the page is live.
export function LegalNotices({ changes }: { changes: LegalChanges }) {
  const day = useSyncExternalStore(never, today, () => null)
  if (!day) return null
  return legalNotices(new Date(day), changes).map((notice) => {
    const { name, verb, href } = PAGES[notice.page]
    return (
      <aside
        key={`${notice.page} ${notice.date} ${notice.text}`}
        aria-label={`Промяна: ${name}`}
        className="bg-surface rounded-card mt-6 max-w-[48rem] p-4 shadow-[inset_0_0_0_1px_var(--hairline-strong)] sm:px-5"
      >
        <p>
          <strong>
            {name} {verb} от{' '}
            {/* Ends in "г.", so the sentence needs no full stop. */}
            <time dateTime={notice.date}>{formatLegalDate(notice.date)}</time>
          </strong>{' '}
          {notice.text}{' '}
          <Link
            href={`${href}#promeni` as Route}
            prefetch={false}
            className="link-prose font-semibold"
          >
            Виж промените
          </Link>
        </p>
      </aside>
    )
  })
}

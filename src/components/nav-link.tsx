'use client'

import type { Route } from 'next'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import styles from './site-header.module.css'

// Marks the current section so screen readers hear it and the link shows a
// thick bar under it. A project page keeps "Проекти" lit.
export function NavLink({ href, children }: { href: Route; children: string }) {
  const pathname = usePathname()
  const current = pathname === href || pathname.startsWith(`${href}/`)
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={styles.link}
    >
      {children}
    </Link>
  )
}

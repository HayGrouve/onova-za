import Link from 'next/link'

import { paths } from '@/lib/paths'

import { NavAkaunt } from './nav-akaunt'
import { NavLink } from './nav-link'
import styles from './site-header.module.css'

// On every page, pinned to the top: the wordmark, the two sections and the
// Акаунт slot. Three words and a wordmark fit a 360px phone, so there is no
// menu to open.
export function SiteHeader() {
  return (
    <header
      className={styles.header}
      // Its own layer in a view transition, so a morphing cover passes under
      // the header instead of over it. Set here because a CSS module would
      // rename it.
      style={{ viewTransitionName: 'site-header' }}
    >
      <div className={`shell ${styles.bar}`}>
        <Link href={paths.home()} className={styles.wordmark}>
          онова за
        </Link>
        <nav aria-label="Основна" className={styles.nav}>
          <NavLink href={paths.projects()}>Проекти</NavLink>
          <NavLink href={paths.about()}>За мен</NavLink>
          <NavAkaunt />
        </nav>
      </div>
    </header>
  )
}

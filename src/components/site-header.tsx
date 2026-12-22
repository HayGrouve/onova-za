import Link from 'next/link'

import { paths } from '@/lib/paths'

import { InLanguage } from './language'
import { NavAkaunt } from './nav-akaunt'
import { NavLink } from './nav-link'
import styles from './site-header.module.css'

// On every page, pinned to the top: the wordmark, the two sections and the
// Акаунт slot. Three words and a wordmark fit a 360px phone, so there is no
// menu to open. The English page has the same bar with words of its own.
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
        <Link href={paths.home()} lang="bg" className={styles.wordmark}>
          онова за
        </Link>
        <InLanguage bg={<BulgarianNav />} en={<EnglishNav />} />
      </div>
    </header>
  )
}

function BulgarianNav() {
  return (
    <nav aria-label="Основна" className={styles.nav}>
      <NavLink href={paths.projects()}>Проекти</NavLink>
      <NavLink href={paths.about()}>За мен</NavLink>
      {/* The way to the page in English. A phone has no room for it here and
          finds it in the footer. */}
      <Link
        href={paths.english()}
        lang="en"
        hrefLang="en"
        className={`${styles.link} ${styles.language}`}
      >
        English
      </Link>
      <NavAkaunt />
    </nav>
  )
}

// On /en the sections are the page's own, and the last link is the way back
// to its other half. The Акаунт and the project pages are in Bulgarian.
function EnglishNav() {
  return (
    <nav aria-label="Main" className={styles.nav}>
      <a href="#client-work" className={styles.link}>
        Client work
      </a>
      <a href="#apps" className={styles.link}>
        Apps
      </a>
      <Link
        href={paths.about()}
        lang="bg"
        hrefLang="bg"
        className={styles.link}
      >
        На български
      </Link>
    </nav>
  )
}

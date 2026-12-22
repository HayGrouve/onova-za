import { CaretRight } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'

import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

// The way back. "Начало" goes to this project's own place on the board, so
// its screen drops back onto its outline there. The page you are on is text,
// not a link, and a phone leaves it out: the H1 is right below. (The
// BreadcrumbList for search engines is in the page's JSON-LD.)
export function Breadcrumb({ project: p }: { project: Project }) {
  return (
    <nav aria-label="Трохи" className={styles.crumbs}>
      <ol>
        <li>
          <Link
            href={{ pathname: paths.home(), hash: p.slug }}
            className={styles.crumb}
          >
            Начало
          </Link>
        </li>
        <li>
          <CaretRight weight="bold" aria-hidden="true" />
          <Link href={paths.projects()} className={styles.crumb}>
            Проекти
          </Link>
        </li>
        <li aria-current="page" className={styles.here}>
          <CaretRight weight="bold" aria-hidden="true" />
          онова за {p.za}
        </li>
      </ol>
    </nav>
  )
}

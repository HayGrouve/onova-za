import { ArrowLeft, CaretRight } from '@phosphor-icons/react/dist/ssr'
import Link from 'next/link'

import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { cn } from '@/lib/utils'

import styles from './project.module.css'

// The way back. From a tablet up, the whole trail; on a phone one link to
// the level above. The page you are on is text, not a link. (The
// BreadcrumbList for search engines is in the page's JSON-LD.)
export function Breadcrumb({ project: p }: { project: Project }) {
  return (
    <nav aria-label="Трохи" className={styles.crumbs}>
      <ol>
        <li className={styles.wide}>
          <Link href={paths.home()} className={styles.crumb}>
            Начало
          </Link>
          <CaretRight aria-hidden="true" className={styles.crumbSep} />
        </li>
        <li>
          <Link href={paths.projects()} className={styles.crumb}>
            <ArrowLeft
              weight="bold"
              aria-hidden="true"
              className={styles.crumbBack}
            />
            Проекти
          </Link>
          <CaretRight
            aria-hidden="true"
            className={cn(styles.crumbSep, styles.wide)}
          />
        </li>
        <li aria-current="page" className={cn(styles.here, styles.wide)}>
          онова за {p.za}
        </li>
      </ol>
    </nav>
  )
}

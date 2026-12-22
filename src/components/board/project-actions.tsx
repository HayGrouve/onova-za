import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { paths } from '@/lib/paths'
import type { Project } from '@/lib/project-schema'
import { waysIn } from '@/lib/ways-in'

import styles from './board-item.module.css'

// The two ways on from a project on the board, each naming it. "Повече"
// goes to its page and takes the whole item as its hit area.
export function ProjectActions({ project: p }: { project: Project }) {
  const [action] = waysIn(p)
  return (
    <div className={styles.actions}>
      {action && (
        <a
          href={action.href}
          className={`${buttonVariants({ variant: 'secondary' })} ${styles.open}`}
        >
          {action.label}
          <span className="sr-only"> онова за {p.za}</span>
        </a>
      )}
      <Link
        href={paths.project(p.slug)}
        className={`${buttonVariants({ variant: 'quiet' })} ${styles.more}`}
      >
        Повече
        <span className="sr-only"> за онова за {p.za}</span>
      </Link>
    </div>
  )
}

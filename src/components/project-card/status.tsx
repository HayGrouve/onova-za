import { STATUSES } from '@/content/taxonomy'
import type { Project } from '@/lib/project-schema'

import styles from './project-card.module.css'

// A project's Статус: always the word, with a dot that only repeats it.
export function Status({ status }: { status: Project['status'] }) {
  return (
    <span className={`chip ${styles.status}`} data-status={status}>
      {STATUSES[status].label}
    </span>
  )
}

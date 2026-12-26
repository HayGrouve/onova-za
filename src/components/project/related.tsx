import { BoardItem } from '@/components/board/board-item'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

// Three more things from the board, by their shapes: the screenshots on this
// page are all of the project it is about.
export function Related({ projects }: { projects: readonly Project[] }) {
  if (projects.length === 0) return null
  return (
    <section aria-labelledby="oshte" className={styles.related}>
      <h2 id="oshte" className={styles.heading}>
        Виж и онова за…
      </h2>
      <ul className={styles.board}>
        {projects.map((p) => (
          <BoardItem key={p.slug} project={p} />
        ))}
      </ul>
    </section>
  )
}

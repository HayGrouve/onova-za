import { BoardItem } from '@/components/board/board-item'
import { kindOf } from '@/lib/board'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

// How wide the screenshot itself gets here, three across or, on a phone, beside
// its words.
const SIZES = {
  wide: '(min-width: 40rem) 20vw, 32vw',
  tall: '(min-width: 40rem) 15vw, 24vw',
  bare: undefined,
}

// Three more things from the board. Never this page's own project
// (relatedTo leaves it out): its screen's transition name must stay unique.
export function Related({ projects }: { projects: readonly Project[] }) {
  if (projects.length === 0) return null
  return (
    <section aria-labelledby="oshte" className={styles.related}>
      <h2 id="oshte" className={styles.heading}>
        Виж и онова за…
      </h2>
      <ul className={styles.board}>
        {projects.map((p) => (
          <BoardItem
            key={p.slug}
            project={p}
            layout="stack"
            sizes={SIZES[kindOf(p)]}
          />
        ))}
      </ul>
    </section>
  )
}

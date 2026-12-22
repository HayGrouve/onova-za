import { BoardItem } from '@/components/board/board-item'
import type { Project } from '@/lib/project-schema'

import styles from './home.module.css'

const ID = 'za-klienti'

// The work for clients, before anything of my own: the first one as large as
// the board allows, the rest side by side.
export function Clients({ projects }: { projects: readonly Project[] }) {
  if (projects.length === 0) return null
  return (
    <section
      id={ID}
      aria-labelledby={`${ID}-title`}
      className={`shell ${styles.section} ${styles.clientsGrid}`}
    >
      <h2 id={`${ID}-title`} className={styles.heading}>
        За клиенти
      </h2>
      <ul className={styles.clients}>
        {projects.map((p, i) => (
          <BoardItem
            key={p.slug}
            project={p}
            large
            first={i === 0}
            layout={i === 0 ? 'side' : 'under'}
            sizes={
              i === 0
                ? '(min-width: 90rem) 670px, (min-width: 64rem) 41vw, 48vw'
                : undefined
            }
          />
        ))}
      </ul>
    </section>
  )
}

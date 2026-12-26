import { BoardItem } from '@/components/board/board-item'
import type { Project } from '@/lib/project-schema'

import styles from './home.module.css'

// The work for clients, before anything of my own: what each site looks like,
// all in one size, side by side.
export function Clients({
  id,
  projects,
}: {
  id: string
  projects: readonly Project[]
}) {
  if (projects.length === 0) return null
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`shell ${styles.section}`}
    >
      <div className={styles.head}>
        <h2 id={`${id}-title`} className={styles.heading}>
          За клиенти
        </h2>
        <p>Сайтове, които направих по поръчка.</p>
      </div>
      <ul className={styles.clients}>
        {projects.map((p) => (
          <BoardItem
            key={p.slug}
            project={p}
            screenSizes="(min-width: 90rem) 420px, (min-width: 64rem) 29vw, (min-width: 40rem) 44vw, 90vw"
          />
        ))}
      </ul>
    </section>
  )
}

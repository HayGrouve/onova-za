import { AkauntCta } from '@/components/home/akaunt-cta'
import { BoardItem } from '@/components/board/board-item'
import { boardRows } from '@/lib/board'
import type { Project } from '@/lib/project-schema'

import styles from './home.module.css'

// "сметката, кухнята и кафето"
const listed = new Intl.ListFormat('bg', { type: 'conjunction' })
const capital = (s: string) => s.charAt(0).toLocaleUpperCase('bg') + s.slice(1)

// Every app of mine, on one continuous board (lib/board.ts makes the rows).
export function Apps({
  id,
  projects,
}: {
  id: string
  projects: readonly Project[]
}) {
  const withAkaunt = projects.filter((p) => p.akaunt).map((p) => p.za)
  const rows = boardRows(projects)
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`shell ${styles.section} ${styles.apps} ${styles.later}`}
      // A tall screen is shorter than the wide one beside it, words
      // included, so the heading takes the room above it.
      data-tucked={
        rows[0]?.length === 2 && rows[0][0].kind === 'tall' ? '' : undefined
      }
    >
      <div className={styles.appsHead}>
        <h2 id={`${id}-title`} className={styles.heading}>
          Приложения
        </h2>
        {withAkaunt.length > 1 && (
          <p className={styles.akaunt}>
            <span>
              {capital(listed.format(withAkaunt))} се отварят с един Акаунт.
            </span>{' '}
            <AkauntCta className={styles.akauntLink} />
          </p>
        )}
      </div>
      <ul className={styles.board}>
        {rows.flat().map(({ project, share, layout, alone, fold }) => (
          <BoardItem
            key={project.slug}
            project={project}
            share={share}
            layout={layout}
            alone={alone}
            fold={fold}
          />
        ))}
      </ul>
    </section>
  )
}

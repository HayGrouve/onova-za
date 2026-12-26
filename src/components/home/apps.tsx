import { BoardItem } from '@/components/board/board-item'
import { Plate } from '@/components/board/plate'
import type { Project } from '@/lib/project-schema'

import { AkauntCta } from './akaunt-cta'
import styles from './home.module.css'

// "сметката, кухнята и кафето"
const listed = new Intl.ListFormat('bg', { type: 'conjunction' })

// Every app of mine, by its shape and what it is for, on a sheet of its own:
// where the paint changes, the work for others ends and mine begins.
export function Apps({
  id,
  projects,
}: {
  id: string
  projects: readonly Project[]
}) {
  const withAkaunt = projects.filter((p) => p.akaunt).map((p) => p.za)
  return (
    <Plate id={id} aria-labelledby={`${id}-title`} className={styles.plate}>
      <div className="shell">
        <div className={styles.head}>
          <h2 id={`${id}-title`} className={styles.heading}>
            Моите приложения
          </h2>
          <p>Сам ги ползвам. Отвори някое и го пробвай.</p>
        </div>
        <ul className={styles.apps}>
          {projects.map((p) => (
            <BoardItem key={p.slug} project={p} />
          ))}
        </ul>
        {withAkaunt.length > 1 && (
          <p className={styles.akaunt}>
            Един Акаунт отваря онова за {listed.format(withAkaunt)}.{' '}
            <AkauntCta className={styles.akauntLink} />
          </p>
        )}
      </div>
    </Plate>
  )
}

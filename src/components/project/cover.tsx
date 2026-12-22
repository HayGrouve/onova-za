import { Hanging } from '@/components/board/hanging'
import type { Project } from '@/lib/project-schema'

import styles from './project.module.css'

// The project's own screen, large on its Контур: what the screen on the
// board becomes when you press it.
export function Cover({ project: p }: { project: Project }) {
  return (
    <div className={styles.cover} data-frame={p.cover?.frame ?? 'none'}>
      <Hanging
        project={p}
        role="cover"
        eager
        quality={85}
        sizes={
          p.cover?.frame === 'phone'
            ? '(min-width: 64rem) 300px, 44vw'
            : '(min-width: 64rem) 46vw, 72vw'
        }
      />
    </div>
  )
}

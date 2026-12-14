import type { Shot } from '@/lib/project-schema'

import { Framed } from './cover'
import styles from './project.module.css'

// One more screen of the project, on a small wash of its hue, with what it
// shows written underneath.
export function ShotFigure({ shot, host }: { shot: Shot; host?: string }) {
  return (
    <figure className={styles.shot} data-frame={shot.frame}>
      <div className={styles.shotMat}>
        <Framed
          shot={shot}
          host={host}
          sizes={
            shot.frame === 'phone'
              ? '(min-width: 480px) 240px, 56vw'
              : '(min-width: 1024px) 620px, 88vw'
          }
        />
      </div>
      {shot.caption && (
        <figcaption className={styles.caption}>{shot.caption}</figcaption>
      )}
    </figure>
  )
}
